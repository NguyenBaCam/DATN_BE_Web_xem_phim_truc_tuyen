const { sendError } = require('../utils/response');
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(res, 'Bạn không có quyền truy cập', 403);
    }
    next();
  };
};