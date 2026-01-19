/**
 * Tiện ích phân trang cho API danh sách
 * Xử lý page, limit, offset
 */

/**
 * Phân tích tham số phân trang từ query
 * @param {Object} query - Đối tượng request.query của Express
 * @param {number} defaultLimit - Số mục mặc định mỗi trang (mặc định: 20)
 * @param {number} maxLimit - Giới hạn tối đa (mặc định: 100)
 * @returns {Object} - { page, limit, offset }
 */
exports.parsePagination = (query, defaultLimit = 20, maxLimit = 100) => {
  let page = parseInt(query.page) || 1;
  let limit = parseInt(query.limit) || defaultLimit;
  
  // Kiểm tra page hợp lệ
  if (page < 1) page = 1;
  
  // Kiểm tra và giới hạn limit
  if (limit < 1) limit = 1;
  if (limit > maxLimit) limit = maxLimit;
  
  const offset = (page - 1) * limit;
  
  return {
    page,
    limit,
    offset
  };
};

/**
 * Tạo đối tượng phản hồi phân trang
 * @param {Array} items - Danh sách mục của trang hiện tại
 * @param {number} total - Tổng số mục
 * @param {number} page - Trang hiện tại
 * @param {number} limit - Số mục mỗi trang
 * @returns {Object} - Phản hồi kèm thông tin phân trang
 */
exports.createPaginatedResponse = (items, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;
  
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  };
};

/**
 * Middleware phân trang - thêm req.pagination
 * @returns {Function} Hàm middleware
 */
exports.paginationMiddleware = (defaultLimit = 20, maxLimit = 100) => {
  return (req, res, next) => {
    req.pagination = exports.parsePagination(req.query, defaultLimit, maxLimit);
    next();
  };
};

/**
 * Ví dụ dùng trong controller:
 * const { limit, offset } = req.pagination;
 * const { count, rows } = await Movie.findAndCountAll({ limit, offset, order: [['createdAt', 'DESC']] });
 * const response = createPaginatedResponse(rows, count, req.pagination.page, req.pagination.limit);
 * return sendSuccess(res, 'Lấy danh sách phim thành công', response);
 */
