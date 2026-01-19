const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const WatchLater = sequelize.define('WatchLater', {
  MaXemSau: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaXemSau'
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
  NgayTao: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'NgayTao'
  }
}, {
  tableName: 'XEMSAU',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['MaNguoiDung', 'MaPhim'],
      name: 'unique_XemSau'
    }
  ]
});

module.exports = WatchLater;
