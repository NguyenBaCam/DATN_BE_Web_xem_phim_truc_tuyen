const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define('Payment', {
  MaThanhToan: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'MaThanhToan'
  },
  MaNguoiDung: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'MaNguoiDung'
  },
  MaDangKy: {
    type: DataTypes.INTEGER,
    field: 'MaDangKy'
  },
  MaGiaoDich: {
    type: DataTypes.STRING(255),
    unique: true,
    field: 'MaGiaoDich'
  },
  TenGoiDichVu: {
    type: DataTypes.STRING(100),
    field: 'TenGoiDichVu'
  },
  LoaiGoi: {
    type: DataTypes.STRING(50),
    field: 'LoaiGoi'
  },
  SoTien: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'SoTien'
  },
  DonViTien: {
    type: DataTypes.STRING(10),
    defaultValue: 'VND',
    field: 'DonViTien'
  },
  PhuongThucThanhToan: {
    type: DataTypes.ENUM('vnpay', 'momo', 'zalopay', 'bank_transfer'),
    allowNull: false,
    field: 'PhuongThucThanhToan'
  },
  TrangThai: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded', 'cancelled'),
    defaultValue: 'pending',
    field: 'TrangThai'
  },
  NgayThanhToan: {
    type: DataTypes.DATE,
    field: 'NgayThanhToan'
  },
  TraLoiCongThanhToan: {
    type: DataTypes.JSON,
    comment: 'Response từ cổng thanh toán',
    field: 'TraLoiCongThanhToan'
  },
  DiaChiIP: {
    type: DataTypes.STRING(50),
    field: 'DiaChiIP'
  },
  ThongTinTrinh: {
    type: DataTypes.TEXT,
    field: 'ThongTinTrinh'
  },
  SoTienHoanTra: {
    type: DataTypes.DECIMAL(10, 2),
    field: 'SoTienHoanTra'
  },
  LyDoHoanTra: {
    type: DataTypes.TEXT,
    field: 'LyDoHoanTra'
  },
  NgayHoanTra: {
    type: DataTypes.DATE,
    field: 'NgayHoanTra'
  },
  GhiChu: {
    type: DataTypes.TEXT,
    field: 'GhiChu'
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
  tableName: 'THANHTOAN',
  timestamps: true,
  createdAt: 'NgayTao',
  updatedAt: 'NgayCapNhat'
});

module.exports = Payment;
