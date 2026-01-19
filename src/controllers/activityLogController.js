const ActivityLogService = require('../services/activityLogService');
const { sendSuccess, sendError } = require('../utils/response');
const { ActivityLog } = require('../models');

exports.getLogs = async (req, res) => {
  try {
    // Frontend có thể gửi userId hoặc MaNguoiDung, cần map sang MaNguoiDung
    const { page = 1, limit = 20, userId, MaNguoiDung, action, module, dateFrom, dateTo, search } = req.query;
    const result = await ActivityLogService.getLogs(
      { 
        MaNguoiDung: userId || MaNguoiDung, // Map userId -> MaNguoiDung
        action, 
        module, 
        dateFrom, 
        dateTo, 
        search 
      },
      parseInt(page),
      parseInt(limit)
    );
    return sendSuccess(res, 'Lấy nhật ký hoạt động thành công', result);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.getStats = async (req, res) => {
  try {
    const { dateFrom, dateTo } = req.query;
    const stats = await ActivityLogService.getActivityStats(dateFrom, dateTo);
    return sendSuccess(res, 'Lấy thống kê nhật ký thành công', stats);
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};

exports.deleteLog = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ActivityLog.destroy({ where: { id } });
    if (!deleted) {
      return sendError(res, 'Không tìm thấy log', 404);
    }
    return sendSuccess(res, 'Xóa nhật ký thành công', { id });
  } catch (error) {
    return sendError(res, error.message, 400);
  }
};
