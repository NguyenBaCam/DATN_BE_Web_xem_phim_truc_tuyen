const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Rating = sequelize.define('Rating', {
  MaDanhGia: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaDanhGia'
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
  DiemDanhGia: {
    type: DataTypes.DECIMAL(3, 1),
    allowNull: false,
    comment: 'Điểm đánh giá từ 0.0 đến 10.0',
    field: 'DiemDanhGia',
    validate: {
      min: 0,
      max: 10
    }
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
  tableName: 'DANHGIA',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat',
  indexes: [
    {
      unique: true,
      fields: ['MaNguoiDung', 'MaPhim'],
      name: 'unique_DanhGia'
    }
  ]
});

module.exports = Rating;
