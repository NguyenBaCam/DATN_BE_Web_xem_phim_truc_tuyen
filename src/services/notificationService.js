const { Notification } = require('../models');
const { Op } = require('sequelize');

// Helper: Map Notification to English
const mapNotification = (notification) => {
  if (!notification) return null;
  const data = notification.toJSON ? notification.toJSON() : notification;
  return {
    id: data.MaThongBao,
    userId: data.MaNguoiDung,
    title: data.TieuDe,
    message: data.NoiDung,
    description: data.MoTa,
    type: data.LoaiThongBao,
    status: data.TrangThai,
    isRead: data.DaDoc,
    readAt: data.NgayDoc,
    priority: data.DoUuTien,
    relatedType: data.LoaiLienQuan,
    relatedId: data.MaLienQuan,
    icon: data.BieuTuong,
    metadata: data.DuLieuBoSung,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat
  };
};

class NotificationService {
  // Tạo thông báo
  async create({ MaNguoiDung, title, message, type, metadata = null }) {
    const notification = await Notification.create({
      MaNguoiDung,
      TieuDe: title,
      NoiDung: message,
      LoaiThongBao: type,
      DuLieuBoSung: metadata
    });
    return mapNotification(notification);
  }

  // Tạo thông báo cho nhiều user
  async createBulk(DanhSachMaNguoiDung, { title, message, type, metadata = null }) {
    const notifications = DanhSachMaNguoiDung.map(MaNguoiDung => ({
      MaNguoiDung,
      TieuDe: title,
      NoiDung: message,
      LoaiThongBao: type,
      DuLieuBoSung: metadata
    }));
    const created = await Notification.bulkCreate(notifications);
    return created.map(n => mapNotification(n));
  }

  // Lấy thông báo của user
  async getUserNotifications(MaNguoiDung, { page = 1, limit = 20, isRead = null }) {
    const offset = (page - 1) * limit;
    const where = { MaNguoiDung: MaNguoiDung };

    if (isRead !== null) {
      where.DaDoc = isRead;
    }

    const { rows, count } = await Notification.findAndCountAll({
      where,
      order: [['NgayTao', 'DESC']],
      limit,
      offset
    });

    // Thống kê toàn bộ thông báo user (không ảnh hưởng bởi filter)
    const totalAll = await Notification.count({ where: { MaNguoiDung: MaNguoiDung } });
    const unreadAll = await Notification.count({ where: { MaNguoiDung: MaNguoiDung, DaDoc: false } });
    const readAll = totalAll - unreadAll;

    return {
      notifications: rows.map(n => mapNotification(n)),
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit),
        unread: unreadAll,
        read: readAll
      }
    };
  }

  // Get unread count
  async getUnreadCount(MaNguoiDung) {
    return await Notification.count({
      where: {
        MaNguoiDung,
        DaDoc: false
      }
    });
  }

  // Đánh dấu đã đọc
  async markAsRead(MaThongBao, MaNguoiDung) {
    const notification = await Notification.findOne({
      where: { MaThongBao: MaThongBao, MaNguoiDung: MaNguoiDung }
    });

    if (!notification) {
      throw new Error('Notification không tồn tại');
    }

    await notification.update({ DaDoc: true, NgayDoc: new Date() });
    return mapNotification(notification);
  }

  // Mark all as read
  async markAllAsRead(MaNguoiDung) {
    await Notification.update(
      { DaDoc: true, NgayDoc: new Date() },
      { where: { MaNguoiDung: MaNguoiDung, DaDoc: false } }
    );
  }

  // Xóa thông báo
  async delete(MaThongBao, MaNguoiDung) {
    const notification = await Notification.findOne({
      where: { MaThongBao: MaThongBao, MaNguoiDung: MaNguoiDung }
    });

    if (!notification) {
      throw new Error('Notification không tồn tại');
    }

    await notification.destroy();
  }

  // Delete old notifications (older than 30 days)
  async cleanupOldNotifications() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const deleted = await Notification.destroy({
      where: {
        DaDoc: true,
        NgayTao: {
          [Op.lt]: thirtyDaysAgo
        }
      }
    });

    return deleted;
  }

  // Notification templates
  async notifyWelcome(MaNguoiDung, userName) {
    return await this.create({
      MaNguoiDung,
      title: 'Chào mừng đến với VaPhim! 🎬',
      message: `Xin chào ${userName}! Cảm ơn bạn đã đăng ký tài khoản. Khám phá hàng ngàn bộ phim hấp dẫn ngay hôm nay!`,
      type: 'system'
    });
  }

  async notifyNewMovie(MaNguoiDung, movieTitle, MaPhim) {
    return await this.create({
      MaNguoiDung,
      title: 'Phim mới đã ra mắt! 🎥',
      message: `"${movieTitle}" đã có sẵn để xem. Đừng bỏ lỡ!`,
      type: 'movie',
      metadata: { MaPhim }
    });
  }

  async notifyPaymentSuccess(MaNguoiDung, planType, amount) {
    return await this.create({
      MaNguoiDung,
      title: 'Thanh toán thành công! 💳',
      message: `Gói ${planType} của bạn đã được kích hoạt. Số tiền: ${amount.toLocaleString('vi-VN')}đ`,
      type: 'payment',
      metadata: { planType, amount }
    });
  }

  async notifySubscriptionExpiring(MaNguoiDung, daysLeft) {
    return await this.create({
      MaNguoiDung,
      title: 'Gói đăng ký sắp hết hạn! ⚠️',
      message: `Gói đăng ký của bạn sẽ hết hạn sau ${daysLeft} ngày. Gia hạn ngay để tiếp tục trải nghiệm!`,
      type: 'subscription'
    });
  }

  async notifyCommentReply(MaNguoiDung, movieTitle, commenterName) {
    return await this.create({
      MaNguoiDung,
      title: 'Có người trả lời bình luận của bạn 💬',
      message: `${commenterName} đã trả lời bình luận của bạn trong "${movieTitle}"`,
      type: 'comment'
    });
  }



  // Get notification stats
  async getStats(MaNguoiDung) {
    const total = await Notification.count({ where: { MaNguoiDung: MaNguoiDung } });
    const unread = await Notification.count({
      where: { MaNguoiDung: MaNguoiDung, DaDoc: false }
    });

    const byType = await Notification.findAll({
      attributes: ['LoaiThongBao', [require('sequelize').fn('COUNT', require('sequelize').col('MaThongBao')), 'count']],
      where: { MaNguoiDung: MaNguoiDung },
      group: ['LoaiThongBao'],
      raw: true,
    });

    return {
      total,
      unread,
      read: total - unread,
      byType: byType.map(t => ({ type: t.LoaiThongBao, count: t.count })),
    };
  }
}

module.exports = new NotificationService();
