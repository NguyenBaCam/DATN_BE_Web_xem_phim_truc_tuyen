const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Movie = sequelize.define('Movie', {
  MaPhim: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaPhim'
  },
  MaTMDB: {
    type: DataTypes.STRING(50),
    unique: true,
    field: 'MaTMDB'
  },
  TieuDe: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'TieuDe'
  },
  TieuDeGoc: {
    type: DataTypes.STRING(255),
    field: 'TieuDeGoc'
  },
  Slug: {
    type: DataTypes.STRING(255),
    field: 'Slug'
  },
  TomTat: {
    type: DataTypes.TEXT,
    field: 'TomTat'
  },
  DuongDanPoster: {
    type: DataTypes.STRING(500),
    field: 'DuongDanPoster'
  },
  DuongDanBackdrop: {
    type: DataTypes.STRING(500),
    field: 'DuongDanBackdrop'
  },
  DuongDanTrailer: {
    type: DataTypes.STRING(500),
    field: 'DuongDanTrailer'
  },
  NgayPhatHanh: {
    type: DataTypes.DATEONLY,
    field: 'NgayPhatHanh'
  },
  ThoiLuong: {
    type: DataTypes.INTEGER,
    comment: 'Thời lượng tính bằng phút',
    field: 'ThoiLuong'
  },
  DiemDanhGia: {
    type: DataTypes.DECIMAL(3, 1),
    defaultValue: 0,
    field: 'DiemDanhGia'
  },
  SoLuotDanhGia: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'SoLuotDanhGia'
  },
  DoPhoBien: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'DoPhoBien'
  },
  SoLuotXem: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'SoLuotXem'
  },
  LoaiPhim: {
    type: DataTypes.ENUM('single', 'series'),
    defaultValue: 'single',
    comment: 'Phim lẻ hoặc phim bộ',
    field: 'LoaiPhim'
  },
  SoTapPhim: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Tổng số tập phim',
    field: 'SoTapPhim'
  },
  SoMua: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Tổng số mùa',
    field: 'SoMua'
  },
  TrangThai: {
    type: DataTypes.STRING(50),
    field: 'TrangThai'
  },
  NgonNgu: {
    type: DataTypes.STRING(10),
    defaultValue: 'vi',
    field: 'NgonNgu'
  },
  TrangThaiHoatDong: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'TrangThaiHoatDong'
  },
  LinkEmbed: {
    type: DataTypes.STRING(1000),
    comment: 'Link embed video chính',
    field: 'LinkEmbed'
  },
  LinkM3U8: {
    type: DataTypes.STRING(1000),
    comment: 'Link M3U8 cho HLS streaming',
    field: 'LinkM3U8'
  },
  ChatLuong: {
    type: DataTypes.STRING(50),
    comment: 'Chất lượng video (HD, FHD, 4K...)',
    field: 'ChatLuong'
  },
  TenServer: {
    type: DataTypes.STRING(100),
    comment: 'Tên server hosting',
    field: 'TenServer'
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
  tableName: 'PHIM',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Movie;
