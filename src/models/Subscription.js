const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Subscription = sequelize.define('Subscription', {
  MaDangKy: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaDangKy'
  },
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaNguoiDung'
  },
  MaGoiDichVu: {
    type: DataTypes.INTEGER,
    field: 'MaGoiDichVu'
  },
  LoaiGoi: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'LoaiGoi'
  },
  GiaTien: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'GiaTien'
  },
  TenGoiDichVu: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'TenGoiDichVu'
  },
  NgayBatDau: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'NgayBatDau'
  },
  NgayKetThuc: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'NgayKetThuc'
  },
  TrangThai: {
    type: DataTypes.ENUM('active', 'expired', 'cancelled'),
    defaultValue: 'active',
    field: 'TrangThai'
  },
  TuDongGiaHan: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'TuDongGiaHan'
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
  tableName: 'DANGKYGOI',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Subscription;
