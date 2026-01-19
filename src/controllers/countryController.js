const Country = require('../models/Country');
const { Op } = require('sequelize');
const { sendSuccess, sendError } = require('../utils/response');

// Helper: Map Country từ Vietnamese DB sang English API response
const mapCountry = (country) => {
  if (!country) return null;
  const c = country.toJSON ? country.toJSON() : country;
  
  return {
    id: c.MaQuocGia,
    code: c.MaISO,
    name: c.TenQuocGia,
    englishName: c.TenTiengAnh,
    createdAt: c.NgayTao
  };
};

/**
 * Country Controller
 * Handle country-related operations
 */
const countryController = {
  /**
   * Get all countries
   * GET /api/countries
   */
  getAllCountries: async (req, res) => {
    try {
      const { search, limit = 100 } = req.query;

      const whereClause = search ? {
        [Op.or]: [
          { TenQuocGia: { [Op.like]: `%${search}%` } },
          { TenTiengAnh: { [Op.like]: `%${search}%` } },
          { MaISO: { [Op.like]: `%${search}%` } }
        ]
      } : {};

      const countries = await Country.findAll({
        where: whereClause,
        order: [['TenTiengAnh', 'ASC']],
        limit: parseInt(limit)
      });

      return sendSuccess(res, 'Lấy danh sách quốc gia thành công', {
        data: countries.map(mapCountry),
        total: countries.length
      });
    } catch (error) {
      console.error('Error fetching countries:', error);
      return sendError(res, error.message || 'Không thể tải danh sách quốc gia', 500);
    }
  },

  /**
   * Get popular countries (for movie filtering)
   * GET /api/countries/popular
   */
  getPopularCountries: async (req, res) => {
    try {
      const popularCodes = [
        'US', 'GB', 'KR', 'JP', 'CN', 'TW', 'HK',
        'FR', 'DE', 'IT', 'ES', 'IN', 'TH', 'VN',
        'CA', 'AU', 'BR', 'MX', 'RU', 'TR'
      ];

      const countries = await Country.findAll({
        where: {
          MaISO: {
            [Op.in]: popularCodes
          }
        },
        order: [['TenTiengAnh', 'ASC']]
      });

      return sendSuccess(res, 'Lấy danh sách quốc gia phổ biến thành công', countries.map(mapCountry));
    } catch (error) {
      console.error('Error fetching popular countries:', error);
      return sendError(res, error.message || 'Không thể tải danh sách quốc gia phổ biến', 500);
    }
  },

  /**
   * Get country by code
   * GET /api/countries/:code
   */
  getCountryByCode: async (req, res) => {
    try {
      const { code } = req.params;

      const country = await Country.findOne({
        where: { MaISO: code.toUpperCase() }
      });

      if (!country) {
        return sendError(res, 'Không tìm thấy quốc gia', 404);
      }

      return sendSuccess(res, 'Lấy thông tin quốc gia thành công', mapCountry(country));
    } catch (error) {
      console.error('Error fetching country:', error);
      return sendError(res, error.message || 'Không thể tải thông tin quốc gia', 500);
    }
  },

  /**
   * Get countries by region
   * GET /api/countries/region/:region
   */
  getCountriesByRegion: async (req, res) => {
    try {
      const { region } = req.params;

      const regionMap = {
        asia: ['KR', 'JP', 'CN', 'TW', 'HK', 'TH', 'VN', 'IN', 'SG', 'MY', 'PH', 'ID'],
        europe: ['GB', 'FR', 'DE', 'IT', 'ES', 'RU', 'PL', 'NL', 'SE', 'NO', 'DK'],
        americas: ['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'CO'],
        oceania: ['AU', 'NZ']
      };

      const countryCodes = regionMap[region.toLowerCase()];

      if (!countryCodes) {
        return sendError(res, 'Khu vực không hợp lệ. Sử dụng: asia, europe, americas, oceania', 400);
      }

      const countries = await Country.findAll({
        where: {
          MaISO: {
            [Op.in]: countryCodes
          }
        },
        order: [['TenTiengAnh', 'ASC']]
      });

      return sendSuccess(res, 'Lấy danh sách quốc gia theo khu vực thành công', {
        region,
        data: countries.map(mapCountry)
      });
    } catch (error) {
      console.error('Error fetching countries by region:', error);
      return sendError(res, error.message || 'Không thể tải danh sách quốc gia theo khu vực', 500);
    }
  }
};

module.exports = countryController;
