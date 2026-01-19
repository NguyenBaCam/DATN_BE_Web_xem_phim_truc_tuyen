const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Plan = sequelize.define('Plan', {
  MaGoiDichVu: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaGoiDichVu'
  },
  LoaiGoi: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false,
    comment: 'basic, premium, vip',
    field: 'LoaiGoi'
  },
  TenGoi: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'TenGoi'
  },
  MoTa: {
    type: DataTypes.TEXT,
    field: 'MoTa'
  },
  GiaTien: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'GiaTien'
  },
  GiaGoc: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: 'Giá gốc trước khi giảm giá',
    field: 'GiaGoc'
  },
  GiamGia: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Phần trăm giảm giá (0-100)',
    field: 'GiamGia'
  },
  PhoBien: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Đánh dấu gói phổ biến',
    field: 'PhoBien'
  },
  ThoiHan: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Số tháng của gói',
    field: 'ThoiHan'
  },
  TinhNang: {
    type: DataTypes.JSON,
    comment: 'Danh sách tính năng dạng JSON',
    field: 'TinhNang'
  },
  TrangThaiHoatDong: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'TrangThaiHoatDong'
  },
  ThuTuHienThi: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'ThuTuHienThi'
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
  tableName: 'GOIDICHVU',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Plan;
