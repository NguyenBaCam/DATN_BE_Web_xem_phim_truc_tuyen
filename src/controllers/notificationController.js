const { sendSuccess, sendError } = require('../utils/response');
const notificationService = require('../services/notificationService');

exports.getUnreadCount = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const unreadCount = await notificationService.getUnreadCount(MaNguoiDung);
    
    return sendSuccess(res, 'Lấy số thông báo thành công', {
      unreadCount
    });
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const { isRead } = req.query;
    
    const result = await notificationService.getUserNotifications(MaNguoiDung, {
      page,
      limit,
      isRead: isRead !== undefined ? isRead === 'true' : null
    });
    
    // sendSuccess wraps everything in {success, message, data: {...}}
    // So we return the notifications array directly, not nested
    // Final response: {success, message, data: [...notifications], pagination: ...}
    // But sendSuccess only accepts ONE data param, so we need to include pagination in data
    return sendSuccess(res, 'Lấy danh sách thông báo thành công', {
      notifications: result.notifications,
      pagination: result.pagination
    });
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await notificationService.markAsRead(id, MaNguoiDung);
    return sendSuccess(res, 'Đánh dấu đã đọc thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await notificationService.markAllAsRead(MaNguoiDung);
    return sendSuccess(res, 'Đánh dấu tất cả đã đọc thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const MaNguoiDung = req.user.MaNguoiDung;
    
    await notificationService.delete(id, MaNguoiDung);
    return sendSuccess(res, 'Xóa thông báo thành công');
  } catch (error) {
    return sendError(res, error.message);
  }
};
