const express = require('express');
const router = express.Router();
const countryController = require('../controllers/countryController');

/**
 * Country Routes
 * Base path: /api/countries
 */

// Lấy tất cả quốc gia
router.get('/', countryController.getAllCountries);

// Lấy quốc gia phổ biến
router.get('/popular', countryController.getPopularCountries);

// Lấy quốc gia theo khu vực
router.get('/region/:region', countryController.getCountriesByRegion);

// Lấy quốc gia theo mã
router.get('/:code', countryController.getCountryByCode);

module.exports = router;
