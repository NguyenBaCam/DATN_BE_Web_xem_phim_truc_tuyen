const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Favorite = sequelize.define('Favorite', {
  MaYeuThich: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaYeuThich'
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
  tableName: 'YEUTHICH',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['MaNguoiDung', 'MaPhim'],
      name: 'unique_YeuThich'
    }
  ]
});

module.exports = Favorite;
