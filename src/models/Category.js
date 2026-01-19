const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  MaDanhMuc: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaDanhMuc'
  },
  TenDanhMuc: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'TenDanhMuc'
  },
  Slug: {
    type: DataTypes.STRING(100),
    unique: true,
    allowNull: false,
    field: 'Slug'
  },
  MoTa: {
    type: DataTypes.TEXT,
    field: 'MoTa'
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
  tableName: 'DANHMUC',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Category;
