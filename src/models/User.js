const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaNguoiDung'
  },
  Email: {
    type: DataTypes.STRING(255),
    unique: true,
    allowNull: false,
    field: 'Email',
    validate: {
      isEmail: true
    }
  },
  MatKhau: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'MatKhau'
  },
  HoTen: {
    type: DataTypes.STRING(255),
    field: 'HoTen'
  },
  AnhDaiDien: {
    type: DataTypes.STRING(500),
    field: 'AnhDaiDien'
  },
  SoDienThoai: {
    type: DataTypes.STRING(20),
    field: 'SoDienThoai'
  },
  VaiTro: {
    type: DataTypes.ENUM('admin', 'user'),
    defaultValue: 'user',
    field: 'VaiTro'
  },
  TrangThaiHoatDong: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'TrangThaiHoatDong'
  },
  TrangThaiDangKy: {
    type: DataTypes.ENUM('free', 'basic', 'premium'),
    defaultValue: 'free',
    field: 'TrangThaiDangKy'
  },
  NgayKetThucDangKy: {
    type: DataTypes.DATE,
    field: 'NgayKetThucDangKy'
  },
  MaGoiDichVu: {
    type: DataTypes.INTEGER,
    field: 'MaGoiDichVu'
  },
  NgayBatDauDangKy: {
    type: DataTypes.DATE,
    field: 'NgayBatDauDangKy'
  },
  EmailDaXacThuc: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'EmailDaXacThuc'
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
  tableName: 'NGUOIDUNG',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat',
  hooks: {
    beforeCreate: async (user) => {
      if (user.MatKhau) {
        user.MatKhau = await bcrypt.hash(user.MatKhau, 10);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('MatKhau')) {
        user.MatKhau = await bcrypt.hash(user.MatKhau, 10);
      }
    }
  }
});

User.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.MatKhau);
};

module.exports = User;
