const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Episode = sequelize.define('Episode', {
  MaTapPhim: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaTapPhim'
  },
  MaPhim: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaPhim'
  },
  SoTapPhim: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'SoTapPhim'
  },
  SoMua: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    field: 'SoMua'
  },
  TieuDe: {
    type: DataTypes.STRING(255),
    field: 'TieuDe'
  },
  TomTat: {
    type: DataTypes.TEXT,
    field: 'TomTat'
  },
  LinkEmbed: {
    type: DataTypes.STRING(1000),
    comment: 'Link embed video của tập',
    field: 'LinkEmbed'
  },
  LinkM3U8: {
    type: DataTypes.STRING(1000),
    comment: 'Link M3U8 cho HLS streaming',
    field: 'LinkM3U8'
  },
  ThoiLuong: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Thời lượng tính bằng giây',
    field: 'ThoiLuong'
  },
  NgayPhatSong: {
    type: DataTypes.DATEONLY,
    field: 'NgayPhatSong'
  },
  DuongDanAnh: {
    type: DataTypes.STRING(500),
    comment: 'Ảnh thumbnail của tập',
    field: 'DuongDanAnh'
  },
  TrangThaiHoatDong: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'TrangThaiHoatDong'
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
  tableName: 'TAPPHIM',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat',
  indexes: [
    {
      unique: true,
      fields: ['MaPhim', 'SoMua', 'SoTapPhim'],
      name: 'unique_TapPhim'
    }
  ]
});

module.exports = Episode;
