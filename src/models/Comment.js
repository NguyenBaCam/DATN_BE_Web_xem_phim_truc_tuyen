const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Comment = sequelize.define('Comment', {
  MaBinhLuan: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaBinhLuan'
  },
  MaPhim: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaPhim'
  },
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaNguoiDung'
  },
  MaBinhLuanCha: {
    type: DataTypes.INTEGER,
    field: 'MaBinhLuanCha',
    comment: 'ID bình luận cha (cho reply)'
  },
  NoiDung: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'NoiDung'
  },
  DiemDanhGia: {
    type: DataTypes.TINYINT,
    field: 'DiemDanhGia',
    comment: 'Đánh giá kèm bình luận (0-10)'
  },
  DaChinhSua: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'DaChinhSua'
  },
  TrangThai: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'approved',
    field: 'TrangThai'
  },
  SoLuotThich: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'SoLuotThich'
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
  tableName: 'BINHLUAN',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Comment;
