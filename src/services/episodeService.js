const { Episode, Movie, WatchHistory } = require('../models');
const sequelize = require('../config/database');
const axios = require('axios');
const logger = require('../utils/logger');

// Helper: Map Episode to English
const mapEpisode = (episode) => {
  if (!episode) return null;
  const data = episode.toJSON ? episode.toJSON() : episode;
  return {
    id: data.MaTapPhim,
    movieId: data.MaPhim,
    episodeNumber: data.SoTapPhim,
    seasonNumber: data.SoMua,
    title: data.TieuDe,
    overview: data.TomTat,
    embedUrl: data.LinkEmbed,
    linkEmbed: data.LinkEmbed,
    m3u8Link: data.LinkM3U8,
    duration: data.ThoiLuong,
    airDate: data.NgayPhatSong,
    stillPath: data.DuongDanAnh,
    isActive: data.TrangThaiHoatDong,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};

class EpisodeService {
  /**
   * Get all episodes with pagination and filtering
   */
  async getAllEpisodes(options = {}) {
    const { page = 1, limit = 20, MaPhim, seasonNumber, search } = options;
    const offset = (page - 1) * limit;

    const where = {};
    if (MaPhim) {
      where.MaPhim = MaPhim;
    }
    if (seasonNumber) {
      where.SoMua = seasonNumber;
    }

    const { count, rows } = await Episode.findAndCountAll({
      where,
      include: [
        {
          model: Movie,
          as: 'Phim',
          attributes: ['MaPhim', 'TieuDe', 'LoaiPhim']
        }
      ],
      order: [['SoMua', 'ASC'], ['SoTapPhim', 'ASC']],
      limit,
      offset
    });

    return {
      episodes: rows.map(ep => mapEpisode(ep)),
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Get episode by ID
   */
  async getEpisodeById(MaTapPhim) {
    const episode = await Episode.findByPk(MaTapPhim, {
      include: [
        {
          model: Movie,
          as: 'Phim',
          attributes: ['MaPhim', 'TieuDe', 'LoaiPhim', 'TomTat', 'DuongDanPoster']
        },
        {
          model: WatchHistory,
          as: 'LichSuXem',
          attributes: ['MaLichSuXem', 'MaNguoiDung', 'LanXemCuoi'],
          limit: 5,
          order: [['LanXemCuoi', 'DESC']]
        }
      ]
    });

    return mapEpisode(episode);
  }

  /**
   * Create new episode
   */
  async createEpisode(data) {
    const { MaPhim, SoTapPhim, seasonNumber, title, embedUrl, linkEmbed, duration, source = 'kkphim1', releaseDate } = data;

    // Validate required fields
    if (!MaPhim || SoTapPhim === undefined || seasonNumber === undefined) {
      throw new Error('Movie ID, episode number, and season number are required');
    }

    // Kiểm tra phim có tồn tại
    const movie = await Movie.findByPk(MaPhim);
    if (!movie) {
      throw new Error('Movie not found');
    }

    // Kiểm tra tập phim đã tồn tại
    const existingEpisode = await Episode.findOne({
      where: {
        MaPhim: MaPhim,
        SoMua: seasonNumber,
        SoTapPhim: SoTapPhim
      }
    });

    if (existingEpisode) {
      throw new Error('Episode already exists for this movie');
    }

    const episode = await Episode.create({
      MaPhim: MaPhim,
      SoTapPhim: SoTapPhim,
      SoMua: seasonNumber,
      TieuDe: title || `Tập ${SoTapPhim}`,
      LinkEmbed: embedUrl || linkEmbed || '',
      ThoiLuong: duration || 0,
      NgayPhatSong: releaseDate,
      TrangThaiHoatDong: true
    });

    // Update movie episodes/seasons count
    await this.updateMovieEpisodeMetadata(MaPhim);

    return mapEpisode(episode);
  }

  /**
   * Update episode
   */
  async updateEpisode(episodeId, data) {
    const episode = await Episode.findByPk(episodeId);
    if (!episode) {
      throw new Error('Episode not found');
    }

    const allowedFields = ['TieuDe', 'LinkEmbed', 'ThoiLuong', 'NgayPhatSong', 'TrangThaiHoatDong'];
    const updateData = {};

    // Map English field names to Vietnamese if needed
    const fieldMapping = {
      title: 'TieuDe',
      linkEmbed: 'LinkEmbed',
      duration: 'ThoiLuong',
      releaseDate: 'NgayPhatSong',
      isActive: 'TrangThaiHoatDong'
    };

    Object.keys(data).forEach(field => {
      const vietnameseField = fieldMapping[field] || field;
      if (allowedFields.includes(vietnameseField)) {
        updateData[vietnameseField] = data[field];
      }
    });

    await episode.update(updateData);
    return mapEpisode(episode);
  }

  /**
   * Delete episode
   */
  async deleteEpisode(MaTapPhim) {
    const episode = await Episode.findByPk(MaTapPhim);
    if (!episode) {
      throw new Error('Episode not found');
    }

    const MaPhim = episode.MaPhim;

    // Xóa lịch sử xem liên quan
    await WatchHistory.destroy({
      where: { MaTapPhim: MaTapPhim }
    });

    // Xóa tập phim
    await episode.destroy();

    // Update movie episodes/seasons count
    await this.updateMovieEpisodeMetadata(MaPhim);
  }

  /**
   * Toggle episode active status
   */
  async toggleEpisodeStatus(MaTapPhim) {
    const episode = await Episode.findByPk(MaTapPhim);
    if (!episode) {
      throw new Error('Episode not found');
    }

    await episode.update({
      TrangThaiHoatDong: !episode.TrangThaiHoatDong
    });

    return mapEpisode(episode);
  }

  /**
   * Get episodes by movie ID
   */
  async getEpisodesByMovieId(MaPhim) {
    const movie = await Movie.findByPk(MaPhim);
    if (!movie) {
      throw new Error('Movie not found');
    }

    const episodes = await Episode.findAll({
      where: { MaPhim: MaPhim },
      order: [['SoMua', 'ASC'], ['SoTapPhim', 'ASC']]
    });

    return episodes.map(ep => mapEpisode(ep));
  }

  /**
   * Update movie episode and season metadata
   */
  async updateMovieEpisodeMetadata(MaPhim) {
    try {
      const episodeCount = await Episode.count({
        where: { MaPhim: MaPhim, TrangThaiHoatDong: true }
      });

      const seasonCount = await Episode.count({
        distinct: true,
        col: 'SoMua',
        where: { MaPhim: MaPhim, TrangThaiHoatDong: true }
      });

      await Movie.update(
        {
          SoTapPhim: episodeCount,
          SoMua: seasonCount
        },
        {
          where: { MaPhim: MaPhim }
        }
      );
    } catch (error) {
      console.error('Error updating movie episode metadata:', error);
    }
  }

  /**
   * Sync episodes using phimapi rules
   * - For movie (single): https://phimapi.com/phim/{slug}
   * - For tv (series): https://phimapi.com/tmdb/tv/{tmdbId}
   * Falls back to kkphim1 slug if phimapi has no data.
   */
  async syncEpisodesFromKkphim1(MaPhim, kkphimSlug, options = {}) {
    const { type: typeHint, tmdbId: tmdbIdHint } = options;
    // Accept either internal ID or tmdbId for convenience
    let movie = await Movie.findByPk(MaPhim);
    if (!movie) {
      movie = await Movie.findOne({ where: { MaTMDB: MaPhim } });
    }
    if (!movie) {
      throw new Error('Movie not found');
    }
    const targetMovieId = movie.MaPhim; // Fixed: use MaPhim instead of id
    const targetTmdbId = movie.MaTMDB || tmdbIdHint;
    const movieType = movie.LoaiPhim === 'series' ? 'tv' : 'movie';
    const type = typeHint || movieType;

    try {
      let episodesData = [];
      let usedSource = null;

      // Source priority per requirement
      if (type === 'tv' && targetTmdbId) {
        // 1) TV first: phimapi tmdb by tv/id
        try {
          const resp = await axios.get(`https://phimapi.com/tmdb/tv/${targetTmdbId}`, {
            timeout: 10000,
            headers: { 'User-Agent': 'VaPhim/1.0' }
          });
          if (resp?.data) {
            const json = resp.data;
            const movieData = json?.movie || json?.data?.movie || json;
            episodesData = movieData?.episodes || [];
            usedSource = 'phimapi:tmdb-tv';
          }
        } catch (e) {
          logger.warn('phimapi tmdb tv fetch failed', { tmdbId: targetTmdbId, error: e.message });
        }
      }

      if ((!episodesData || episodesData.length === 0) && type === 'movie' && kkphimSlug) {
        // 2) Movie: phimapi by slug
        try {
          const resp = await axios.get(`https://phimapi.com/phim/${kkphimSlug}`, {
            timeout: 10000,
            headers: { 'User-Agent': 'VaPhim/1.0' }
          });
          if (resp?.data) {
            const json = resp.data;
            const movieData = json?.movie || json?.data?.movie || json;
            episodesData = movieData?.episodes || [];
            usedSource = 'phimapi:slug-movie';
          }
        } catch (e) {
          logger.warn('phimapi movie slug fetch failed', { kkphimSlug, error: e.message });
        }
      }

      // 3) As a final fallback, kkphim1 by slug if provided
      if ((!episodesData || episodesData.length === 0) && kkphimSlug) {
        try {
          const resp = await axios.get(`https://api.kkphim.pro/api/films/detail`, {
            params: { slug: kkphimSlug },
            timeout: 10000,
            headers: { 'User-Agent': 'VaPhim/1.0' }
          });
          if (resp?.data) {
            const json = resp.data;
            const movieData = json?.data?.movie;
            episodesData = movieData?.episodes || [];
            usedSource = 'kkphim1:slug';
          }
        } catch (e) {
          logger.warn('kkphim1 slug fetch failed', { kkphimSlug, error: e.message });
        }
      }

      if (!episodesData || episodesData.length === 0) {
        logger.error('Sync episodes found none', { PhimId: targetMovieId, kkphimSlug, type, tmdbId: targetTmdbId });
        throw new Error('No episodes found from sources');
      }

      let createdCount = 0;
      let updatedCount = 0;

      // Flatten and check links availability first
      const allServerEpisodes = [];
      for (const group of episodesData) {
        const serverData = group?.server_data || [];
        for (const ep of serverData) allServerEpisodes.push(ep);
      }
      const anyLinkAvailable = allServerEpisodes.some(ep => !!(ep?.link_embed || ep?.link_m3u8));
      if (!anyLinkAvailable) {
        throw new Error('Nguồn chưa cập nhật link phát cho tập phim');
      }

      // Process each server's episodes
      for (const serverGroup of episodesData) {
        const serverData = serverGroup.server_data || [];
        for (let i = 0; i < serverData.length; i++) {
          const ep = serverData[i];
          const episodeNumber = i + 1; // Dùng index làm số tập
          const seasonNumber = 1; // Season mặc định (có thể điều chỉnh sau)
          const title = ep.name || ep.filename || `Tập ${episodeNumber}`;
          const linkEmbed = ep.link_embed || ep.link_m3u8 || '';

          const [episode, created] = await Episode.findOrCreate({
            where: { MaPhim: targetMovieId, SoMua: seasonNumber, SoTapPhim: episodeNumber },
            defaults: { TieuDe: title, LinkEmbed: linkEmbed, TrangThaiHoatDong: true }
          });

          if (created) {
            createdCount++;
          } else {
            await episode.update({ TieuDe: title, LinkEmbed: linkEmbed });
            updatedCount++;
          }
        }
      }

      // Update movie metadata
      await this.updateMovieEpisodeMetadata(targetMovieId);

      const result = {
        success: true,
        message: `Synced ${createdCount} new episodes and updated ${updatedCount} existing episodes`,
        createdCount,
        updatedCount,
        totalEpisodes: createdCount + updatedCount,
        source: usedSource || 'unknown'
      };
      logger.info('Sync episodes completed', { PhimId: targetMovieId, kkphimSlug, type, tmdbId: targetTmdbId, ...result });
      return result;
    } catch (error) {
      throw new Error(`Failed to sync episodes: ${error.message}`);
    }
  }
}

module.exports = new EpisodeService();
