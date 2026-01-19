const { Genre, Movie } = require('../models');
const { Op } = require('sequelize');

class GenreService {
  /**
   * Helper: Map Genre to English
   */
  mapGenreToResponse(genre) {
    if (!genre) return null;
    const data = genre.toJSON ? genre.toJSON() : genre;
    return {
      id: data.MaTheLoai,
      name: data.TenTheLoai,
      slug: data.Slug,
      description: data.MoTa,
      isActive: data.TrangThaiHoatDong,
      createdAt: data.NgayTao,
      updatedAt: data.NgayCapNhat
    };
  }

  /**
   * Get all genres with pagination
   */
  async getGenres({ page = 1, limit = 50, search = '', isActive = null } = {}) {
    const offset = (page - 1) * limit;
    
    const where = {};
    
    if (search) {
      where[Op.or] = [
        { TenTheLoai: { [Op.like]: `%${search}%` } },
        { Slug: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (isActive !== null) {
      where.TrangThaiHoatDong = isActive;
    }

    const { count, rows } = await Genre.findAndCountAll({
      where,
      limit,
      offset,
      order: [['TenTheLoai', 'ASC']]
    });

    return {
      data: rows.map(genre => this.mapGenreToResponse(genre)),
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Get genre by ID
   */
  async getGenreById(id) {
    const genre = await Genre.findByPk(id, {
      include: [
        {
          model: Movie,
          as: 'Phim',
          attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster', 'NgayPhatHanh', 'DiemDanhGia'],
          through: { attributes: [] },
          limit: 10
        }
      ]
    });

    if (!genre) {
      throw new Error('Thể loại không tồn tại');
    }

    const mapped = this.mapGenreToResponse(genre);
    // Map included movies if present
    if (genre.Phim) {
      const { mapMovie } = require('./movieService');
      mapped.movies = genre.Phim.map(mapMovie);
    }
    return mapped;
  }

  /**
   * Create new genre
   */
  async createGenre(data) {
    const { name, slug, tmdbId, description } = data;

    // Kiểm tra slug trùng
    const existing = await Genre.findOne({ where: { Slug: slug } });
    if (existing) {
      throw new Error('Slug đã tồn tại');
    }

    const genre = await Genre.create({
      TenTheLoai: name,
      Slug: slug,
      MaTMDB: tmdbId,
      MoTa: description,
      TrangThaiHoatDong: true
    });

    return this.mapGenreToResponse(genre);
  }

  /**
   * Update genre
   */
  async updateGenre(id, data) {
    const genre = await Genre.findByPk(id);
    
    if (!genre) {
      throw new Error('Thể loại không tồn tại');
    }

    // Check slug duplicate (except current)
    if (data.slug && data.slug !== genre.Slug) {
      const existing = await Genre.findOne({ 
        where: { 
          Slug: data.slug,
          MaTheLoai: { [Op.ne]: id }
        } 
      });
      
      if (existing) {
        throw new Error('Slug đã tồn tại');
      }
    }

    const updateData = {};
    if (data.name) updateData.TenTheLoai = data.name;
    if (data.slug) updateData.Slug = data.slug;
    if (data.description !== undefined) updateData.MoTa = data.description;
    if (data.tmdbId) updateData.MaTMDB = data.tmdbId;
    if (data.isActive !== undefined) updateData.TrangThaiHoatDong = data.isActive;

    await genre.update(updateData);
    return this.mapGenreToResponse(genre);
  }

  /**
   * Delete genre
   */
  async deleteGenre(id) {
    const genre = await Genre.findByPk(id);
    
    if (!genre) {
      throw new Error('Thể loại không tồn tại');
    }

    // Check if genre is used by movies
    const movieCount = await genre.countPhim();
    if (movieCount > 0) {
      throw new Error(`Không thể xóa thể loại đang được sử dụng bởi ${movieCount} phim`);
    }

    await genre.destroy();
    return true;
  }

  /**
   * Toggle genre active status
   */
  async toggleActive(id) {
    const genre = await Genre.findByPk(id);
    
    if (!genre) {
      throw new Error('Thể loại không tồn tại');
    }

    await genre.update({ TrangThaiHoatDong: !genre.TrangThaiHoatDong });
    return genre;
  }

  /**
   * Get genres by TMDB IDs (for sync)
   */
  async getGenresByTmdbIds(tmdbIds) {
    const genres = await Genre.findAll({
      where: {
        MaTMDB: { [Op.in]: tmdbIds }
      }
    });
    return genres.map(g => this.mapGenreToResponse(g));
  }

  /**
   * Sync genres from TMDB
   */
  async syncFromTMDB(tmdbGenres) {
    const results = {
      created: 0,
      updated: 0,
      errors: []
    };

    for (const tmdbGenre of tmdbGenres) {
      try {
        const [genre, created] = await Genre.findOrCreate({
          where: { MaTMDB: tmdbGenre.id },
          defaults: {
            TenTheLoai: tmdbGenre.name,
            Slug: this.generateSlug(tmdbGenre.name),
            MaTMDB: tmdbGenre.id,
            TrangThaiHoatDong: true
          }
        });

        if (created) {
          results.created++;
        } else {
          await genre.update({ TenTheLoai: tmdbGenre.name });
          results.updated++;
        }
      } catch (error) {
        results.errors.push({
          genreId: tmdbGenre.id,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Generate slug from name
   */
  generateSlug(name) {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
}

module.exports = new GenreService();
