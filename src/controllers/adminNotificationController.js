const { sendSuccess, sendError } = require('../utils/response');
const notificationService = require('../services/notificationService');
const { User, Notification } = require('../models');
const { Op } = require('sequelize');

// Send notification to users
exports.sendNotification = async (req, res) => {
  try {
    const {
      recipients = {},
      title,
      message,
      description,
      type = 'system',
      relatedType = null,
      relatedId = null,
      scheduledAt = null
    } = req.body;

    // Validation
    if (!title || !message) {
      return sendError(res, 'title và message là bắt buộc', 400);
    }

    let NguoiDungIds = [];
    const { type: recipientType, roles, userIds } = recipients;

    if (recipientType === 'all') {
      // Get all active users
      const allUsers = await User.findAll({
        attributes: ['MaNguoiDung'],
        where: { TrangThaiHoatDong: true }
      });
      NguoiDungIds = allUsers.map(u => u.MaNguoiDung);
    } else if (recipientType === 'role') {
      // Get users by role
      if (!roles || roles.length === 0) {
        return sendError(res, 'Vui lòng chỉ định roles', 400);
      }
      const roleUsers = await User.findAll({
        attributes: ['MaNguoiDung'],
        where: {
          TrangThaiHoatDong: true,
          VaiTro: { [Op.in]: roles }
        }
      });
      NguoiDungIds = roleUsers.map(u => u.MaNguoiDung);
    } else if (recipientType === 'users') {
      // Specific users
      if (!userIds || userIds.length === 0) {
        return sendError(res, 'Vui lòng chỉ định userIds', 400);
      }
      NguoiDungIds = userIds;
    } else {
      return sendError(res, 'recipients.type phải là: all, role, hoặc users', 400);
    }

    if (NguoiDungIds.length === 0) {
      return sendError(res, 'Không tìm thấy users phù hợp với tiêu chí', 404);
    }

    // Create notifications for all users
    const notifications = NguoiDungIds.map(MaNguoiDung => ({
      MaNguoiDung,
      TieuDe: title,
      NoiDung: message,
      MoTa: description,
      LoaiThongBao: type,
      LoaiLienQuan: relatedType,
      MaLienQuan: relatedId,
      DaDoc: false,
      TrangThai: scheduledAt ? 'scheduled' : 'sent',
      ThoiGianHenGui: scheduledAt ? new Date(scheduledAt) : null,
      ThoiGianGui: scheduledAt ? null : new Date()
    }));

    const result = await Notification.bulkCreate(notifications);

    return sendSuccess(res, 'Gửi thông báo thành công', {
      sentCount: result.length,
      NguoiDungIds: NguoiDungIds.slice(0, 10), // Show first 10
      totalUsers: NguoiDungIds.length
    }, 201);
  } catch (error) {
    console.error('Error sending notification:', error);
    return sendError(res, error.message);
  }
};

// Get sent notifications (admin view) - Grouped by notification content
exports.getAdminNotifications = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const { status = null, type = null, isRead = null } = req.query;

    let where = {};
    if (status) where.TrangThai = status;
    if (type) where.LoaiThongBao = type;
    if (isRead !== null && isRead !== undefined) where.DaDoc = isRead === 'true';

    // Get all notifications matching filter
    const allNotifications = await Notification.findAll({
      where,
      attributes: [
        'MaThongBao',
        'MaNguoiDung', 
        'TieuDe',
        'NoiDung',
        'MoTa',
        'LoaiThongBao',
        'TrangThai',
        'ThoiGianGui',
        'DaDoc',
        'NgayTao',
        'NgayCapNhat'
      ],
      order: [['NgayTao', 'DESC']],
      raw: true
    });

    // Group notifications by TieuDe + NoiDung + NgayTao (same notification sent to multiple users)
    const groupedMap = new Map();
    
    allNotifications.forEach(notif => {
      // Create unique key for grouping (using first few chars of timestamp to group by same send batch)
      const timeKey = new Date(notif.NgayTao).toISOString().slice(0, 19); // Group by second precision
      const groupKey = `${notif.TieuDe}|${notif.NoiDung}|${timeKey}|${notif.LoaiThongBao}`;
      
      if (!groupedMap.has(groupKey)) {
        groupedMap.set(groupKey, {
          id: notif.MaThongBao, // Use first notification's ID
          title: notif.TieuDe,
          message: notif.NoiDung,
          description: notif.MoTa,
          type: notif.LoaiThongBao,
          status: notif.TrangThai,
          sentAt: notif.ThoiGianGui,
          createdAt: notif.NgayTao,
          updatedAt: notif.NgayCapNhat,
          recipients: [],
          totalRecipients: 0,
          readCount: 0,
          unreadCount: 0
        });
      }
      
      const group = groupedMap.get(groupKey);
      group.recipients.push({
        userId: notif.MaNguoiDung,
        isRead: notif.DaDoc,
        notificationId: notif.MaThongBao
      });
      group.totalRecipients++;
      if (notif.DaDoc) {
        group.readCount++;
      } else {
        group.unreadCount++;
      }
    });

    // Convert to array and sort by createdAt DESC
    let groupedNotifications = Array.from(groupedMap.values()).sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Pagination on grouped data
    const total = groupedNotifications.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginatedData = groupedNotifications.slice(offset, offset + limit);

    return sendSuccess(res, 'Lấy danh sách thông báo thành công', {
      data: paginatedData,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching admin notifications:', error);
    return sendError(res, error.message);
  }
};

// Update scheduled notification
exports.updateNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, description, scheduledAt } = req.body;

    const notification = await Notification.findByPk(id);
    if (!notification) {
      return sendError(res, 'Không tìm thấy thông báo', 404);
    }

    // Can only update draft/scheduled
    if (notification.TrangThai === 'sent' || notification.TrangThai === 'failed') {
      return sendError(res, 'Chỉ có thể chỉnh sửa thông báo draft/scheduled', 400);
    }

    await notification.update({
      TieuDe: title || notification.TieuDe,
      NoiDung: message || notification.NoiDung,
      MoTa: description || notification.MoTa,
      ThoiGianHenGui: scheduledAt ? new Date(scheduledAt) : notification.ThoiGianHenGui
    });

    return sendSuccess(res, 'Cập nhật thông báo thành công', notification);
  } catch (error) {
    console.error('Error updating notification:', error);
    return sendError(res, error.message);
  }
};

// Delete notification (only draft/scheduled) - will delete all notifications in the same group
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByPk(id);
    if (!notification) {
      return sendError(res, 'Không tìm thấy thông báo', 404);
    }

    if (notification.TrangThai === 'sent' || notification.TrangThai === 'failed') {
      return sendError(res, 'Chỉ có thể xóa thông báo draft/scheduled', 400);
    }

    // Find all notifications with same title, message, and created within 1 second (same batch)
    const createdAt = new Date(notification.NgayTao);
    const startTime = new Date(createdAt.getTime() - 1000); // 1 second before
    const endTime = new Date(createdAt.getTime() + 1000); // 1 second after

    const deletedCount = await Notification.destroy({
      where: {
        TieuDe: notification.TieuDe,
        NoiDung: notification.NoiDung,
        LoaiThongBao: notification.LoaiThongBao,
        NgayTao: {
          [Op.between]: [startTime, endTime]
        }
      }
    });

    return sendSuccess(res, `Đã xóa ${deletedCount} thông báo thành công`);
  } catch (error) {
    console.error('Error deleting notification:', error);
    return sendError(res, error.message);
  }
};

// Get notification statistics
exports.getNotificationStats = async (req, res) => {
  try {
    let columns = null;
    try {
      columns = await Notification.describe();
    } catch (e) {
      columns = null;
    }

    const columnExists = (name) => {
      const attr = Notification.rawAttributes[name];
      if (!attr) return false;
      if (!columns) return true;
      const fieldName = attr.field ? attr.field : name;
      return Object.prototype.hasOwnProperty.call(columns, fieldName);
    };

    const totalNotifications = await Notification.count();
    const sentNotifications = columnExists('TrangThai')
      ? await Notification.count({ where: { TrangThai: 'sent' } })
      : 0;
    const scheduledNotifications = columnExists('TrangThai')
      ? await Notification.count({ where: { TrangThai: 'scheduled' } })
      : 0;
    const readCount = columnExists('DaDoc')
      ? await Notification.count({ where: { DaDoc: true } })
      : 0;
    const unreadCount = columnExists('DaDoc')
      ? await Notification.count({ where: { DaDoc: false } })
      : 0;

    return sendSuccess(res, 'Lấy thống kê thông báo thành công', {
      total: totalNotifications,
      sent: sentNotifications,
      scheduled: scheduledNotifications,
      read: readCount,
      unread: unreadCount,
      readRate: totalNotifications > 0 ? Math.round((readCount / totalNotifications) * 100) : 0
    });
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    return sendError(res, error.message);
  }
};
