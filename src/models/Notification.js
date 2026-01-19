const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('Notification', {
  MaThongBao: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaThongBao'
  },
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaNguoiDung'
  },
  TieuDe: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'TieuDe'
  },
  NoiDung: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'NoiDung'
  },
  MoTa: {
    type: DataTypes.TEXT,
    field: 'MoTa'
  },
  LoaiThongBao: {
    type: DataTypes.ENUM('system', 'payment', 'subscription', 'movie', 'comment', 'promotion'),
    defaultValue: 'system',
    comment: 'Phân loại thông báo',
    field: 'LoaiThongBao'
  },
  TrangThai: {
    type: DataTypes.ENUM('draft', 'scheduled', 'sent', 'failed'),
    defaultValue: 'draft',
    field: 'TrangThai'
  },
  ThoiGianHenGui: {
    type: DataTypes.DATE,
    comment: 'Thời điểm dự kiến gửi',
    field: 'ThoiGianHenGui'
  },
  ThoiGianGui: {
    type: DataTypes.DATE,
    comment: 'Thời điểm đã gửi thực tế',
    field: 'ThoiGianGui'
  },
  DuLieuBoSung: {
    type: DataTypes.JSON,
    comment: 'Dữ liệu bổ sung dạng JSON',
    field: 'DuLieuBoSung'
  },
  DaDoc: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'DaDoc'
  },
  NgayDoc: {
    type: DataTypes.DATE,
    field: 'NgayDoc'
  },
  DoUuTien: {
    type: DataTypes.ENUM('low', 'normal', 'high'),
    defaultValue: 'normal',
    field: 'DoUuTien'
  },
  LoaiLienQuan: {
    type: DataTypes.STRING(50),
    field: 'LoaiLienQuan'
  },
  MaLienQuan: {
    type: DataTypes.INTEGER,
    comment: 'ID của đối tượng liên quan',
    field: 'MaLienQuan'
  },
  BieuTuong: {
    type: DataTypes.STRING(50),
    defaultValue: 'Bell',
    comment: 'Tên icon (VD: Bell)',
    field: 'BieuTuong'
  },
  Mau: {
    type: DataTypes.STRING(50),
    defaultValue: 'blue',
    comment: 'Màu chủ đạo của thông báo',
    field: 'Mau'
  },
  DuongDanHanhDong: {
    type: DataTypes.STRING(255),
    comment: 'Link hành động tùy chọn',
    field: 'DuongDanHanhDong'
  },
  NgayTao: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'NgayTao'
  },
  NgayCapNhat: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'NgayCapNhat'
  }
}, {
  tableName: 'THONGBAO',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Notification;
