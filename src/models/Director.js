const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Director = sequelize.define('Director', {
  MaDaoDien: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaDaoDien'
  },
  HoTen: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'HoTen'
  },
  Slug: {
    type: DataTypes.STRING(255),
    field: 'Slug'
  },
  AnhDaiDien: {
    type: DataTypes.STRING(500),
    field: 'AnhDaiDien'
  },
  MaQuocGia: {
    type: DataTypes.INTEGER,
    field: 'MaQuocGia'
  },
  TieuSu: {
    type: DataTypes.TEXT,
    field: 'TieuSu'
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
  tableName: 'DAODIEN',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Director;
