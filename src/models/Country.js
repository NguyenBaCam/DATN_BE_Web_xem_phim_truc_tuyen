const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Country = sequelize.define('Country', {
  MaQuocGia: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaQuocGia'
  },
  MaISO: {
    type: DataTypes.STRING(10),
    unique: true,
    allowNull: false,
    comment: 'Mã ISO 3166-1 alpha-2 (VD: VN, US, KR)',
    field: 'MaISO'
  },
  TenQuocGia: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'TenQuocGia'
  },
  TenTiengAnh: {
    type: DataTypes.STRING(100),
    field: 'TenTiengAnh'
  },
  NgayTao: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'NgayTao'
  }
}, {
  tableName: 'QUOCGIA',
  timestamps: false
});

module.exports = Country;
