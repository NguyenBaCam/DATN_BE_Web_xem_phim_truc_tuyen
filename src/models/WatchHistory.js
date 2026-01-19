const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const WatchHistory = sequelize.define('WatchHistory', {
  MaLichSu: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaLichSu'
  },
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaNguoiDung'
  },
  MaPhim: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaPhim'
  },
  MaTapPhim: {
    type: DataTypes.INTEGER,
    comment: 'ID tập phim đang xem (nếu là phim bộ)',
    field: 'MaTapPhim'
  },
  ThoiGianDaXem: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Thời gian đã xem (giây)',
    field: 'ThoiGianDaXem'
  },
  TongThoiLuong: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Tổng thời lượng phim/tập (giây)',
    field: 'TongThoiLuong'
  },
  PhanTramTienDo: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Phần trăm đã xem',
    field: 'PhanTramTienDo'
  },
  LanXemCuoi: {
    type: DataTypes.DATE,
    field: 'LanXemCuoi'
  },
  DaXemXong: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'DaXemXong'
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
  tableName: 'LICHSUXEM',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = WatchHistory;
