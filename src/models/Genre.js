const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Genre = sequelize.define('Genre', {
  MaTheLoai: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaTheLoai'
  },
  TenTheLoai: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'TenTheLoai'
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
  tableName: 'THELOAI',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Genre;
