const Joi = require('joi');

const createOrUpdate = Joi.object({
  rating: Joi.number().min(0).max(10).required(),
  review: Joi.string().max(1000).allow('').optional()
});

module.exports = { createOrUpdate };
