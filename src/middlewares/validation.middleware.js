const { sendError } = require('../utils/response');

exports.validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path[0],
        message: detail.message
      }));

      return sendError(res, 'Dữ liệu không hợp lệ', 400, errors);
    }

    next();
  };
};