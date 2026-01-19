const episodeService = require('../services/episodeService');
const { sendSuccess, sendError } = require('../utils/response');

exports.getAllEpisodes = async (req, res) => {
  try {
    const { page = 1, limit = 20, MaPhim, seasonNumber } = req.query;
    const result = await episodeService.getAllEpisodes({
      page: parseInt(page),
      limit: parseInt(limit),
      MaPhim: MaPhim ? parseInt(MaPhim) : undefined,
      seasonNumber: seasonNumber ? parseInt(seasonNumber) : undefined
    });

    return sendSuccess(res, 'Lấy danh sách tập phim thành công', result);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getEpisodeById = async (req, res) => {
  try {
    const { id } = req.params;
    const episode = await episodeService.getEpisodeById(id);

    if (!episode) {
      return sendError(res, 'Không tìm thấy tập phim', 404);
    }

    return sendSuccess(res, 'Lấy chi tiết tập phim thành công', episode);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getEpisodesByMovieId = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const episodes = await episodeService.getEpisodesByMovieId(MaPhim);

    return sendSuccess(res, 'Lấy danh sách tập phim thành công', episodes);
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.createEpisode = async (req, res) => {
  try {
    // Accept both camelCase and snake_case from frontend
    const { 
      MaPhim, movieId, movie_id,
      SoTapPhim, episodeNumber, episode_number,
      seasonNumber, season_number,
      title, 
      embedUrl, linkEmbed, link_embed,
      streamUrl, stream_url,
      m3u8Url, m3u8_url,
      duration, 
      source, 
      releaseDate, release_date 
    } = req.body;

    // Use the first non-undefined value
    const finalMaPhim = MaPhim || movieId || movie_id;
    const finalSoTapPhim = SoTapPhim || episodeNumber || episode_number;
    const finalSeasonNumber = seasonNumber || season_number || 1;
    const finalLinkEmbed = embedUrl || linkEmbed || link_embed;

    const episode = await episodeService.createEpisode({
      MaPhim: finalMaPhim,
      SoTapPhim: finalSoTapPhim,
      seasonNumber: finalSeasonNumber,
      title,
      embedUrl: finalLinkEmbed,
      linkEmbed: finalLinkEmbed,
      duration,
      source,
      releaseDate: releaseDate || release_date
    });

    return sendSuccess(res, 'Tạo tập phim thành công', episode, 201);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.updateEpisode = async (req, res) => {
  try {
    const { id } = req.params;
    // Accept both camelCase and snake_case from frontend
    const { 
      title, 
      embedUrl, linkEmbed, link_embed,
      streamUrl, stream_url,
      m3u8Url, m3u8_url,
      duration, 
      source, 
      releaseDate, release_date,
      isActive, active 
    } = req.body;

    const finalLinkEmbed = embedUrl || linkEmbed || link_embed;

    const episode = await episodeService.updateEpisode(id, {
      title,
      embedUrl: finalLinkEmbed,
      linkEmbed: finalLinkEmbed,
      duration,
      source,
      releaseDate: releaseDate || release_date,
      isActive: isActive !== undefined ? isActive : active
    });

    return sendSuccess(res, 'Cập nhật tập phim thành công', episode);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.deleteEpisode = async (req, res) => {
  try {
    const { id } = req.params;
    await episodeService.deleteEpisode(id);

    return sendSuccess(res, 'Xóa tập phim thành công');
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.toggleEpisodeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const episode = await episodeService.toggleEpisodeStatus(id);

    return sendSuccess(res, 'Cập nhật trạng thái tập phim thành công', episode);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.syncEpisodesFromKkphim1 = async (req, res) => {
  try {
    const { MaPhim } = req.params;
    const { kkphimSlug, type, tmdbId } = req.body;

    if (!kkphimSlug && !tmdbId) {
      return sendError(res, 'kkphimSlug or tmdbId is required', 400);
    }

    const result = await episodeService.syncEpisodesFromKkphim1(MaPhim, kkphimSlug, { type, tmdbId });

    return sendSuccess(res, 'Đồng bộ tập phim từ kkphim1 thành công', result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

