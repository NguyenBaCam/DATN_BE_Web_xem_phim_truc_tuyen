const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ActivityLog = sequelize.define('ActivityLog', {
  MaNhatKi: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaNhatKi'
  },
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    field: 'MaNguoiDung'
  },
  HanhDong: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Loại hành động (login, register, watch, comment...)',
    field: 'HanhDong'
  },
  LoaiDoiTuong: {
    type: DataTypes.STRING(50),
    comment: 'Loại đối tượng (movie, user, payment...)',
    field: 'LoaiDoiTuong'
  },
  MaDoiTuong: {
    type: DataTypes.INTEGER,
    comment: 'ID của đối tượng',
    field: 'MaDoiTuong'
  },
  MoTa: {
    type: DataTypes.TEXT,
    field: 'MoTa'
  },
  DiaChiIP: {
    type: DataTypes.STRING(50),
    field: 'DiaChiIP'
  },
  ThongTinTrinh: {
    type: DataTypes.TEXT,
    field: 'ThongTinTrinh'
  },
  DuLieuBoSung: {
    type: DataTypes.JSON,
    comment: 'Dữ liệu bổ sung dạng JSON',
    field: 'DuLieuBoSung'
  },
  NgayTao: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'NgayTao'
  }
}, {
  tableName: 'NHATKIHOATDONG',
  timestamps: false
});

module.exports = ActivityLog;
