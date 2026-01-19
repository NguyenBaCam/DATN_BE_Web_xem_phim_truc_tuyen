/**
 * MODELS INDEX - VIETNAMESE VERSION
 * Định nghĩa tất cả models và relationships theo schema tiếng Việt
 */

const User = require('./User');
const Movie = require('./Movie');
const Comment = require('./Comment');
const Rating = require('./Rating');
const Episode = require('./Episode');
const WatchHistory = require('./WatchHistory');
const Favorite = require('./Favorite');
const WatchLater = require('./WatchLater');
const Subscription = require('./Subscription');
const Payment = require('./Payment');
const Notification = require('./Notification');
const Plan = require('./Plan');
const Category = require('./Category');
const ActivityLog = require('./ActivityLog');
const Genre = require('./Genre');
const Country = require('./Country');
const Actor = require('./Actor');
const Director = require('./Director');

// ==================== QUAN HỆ USER ====================
// User có nhiều Comment
User.hasMany(Comment, {
  foreignKey: 'MaNguoiDung',
  as: 'BinhLuan',
  onDelete: 'CASCADE'
});
Comment.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều Rating
User.hasMany(Rating, {
  foreignKey: 'MaNguoiDung',
  as: 'DanhGia',
  onDelete: 'CASCADE'
});
Rating.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều WatchHistory
User.hasMany(WatchHistory, {
  foreignKey: 'MaNguoiDung',
  as: 'LichSuXem',
  onDelete: 'CASCADE'
});
WatchHistory.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều Favorite
User.hasMany(Favorite, {
  foreignKey: 'MaNguoiDung',
  as: 'YeuThich',
  onDelete: 'CASCADE'
});
Favorite.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều WatchLater
User.hasMany(WatchLater, {
  foreignKey: 'MaNguoiDung',
  as: 'XemSau',
  onDelete: 'CASCADE'
});
WatchLater.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều Subscription
User.hasMany(Subscription, {
  foreignKey: 'MaNguoiDung',
  as: 'DangKyGoi',
  onDelete: 'CASCADE'
});
Subscription.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều Payment
User.hasMany(Payment, {
  foreignKey: 'MaNguoiDung',
  as: 'ThanhToan',
  onDelete: 'CASCADE'
});
Payment.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều Notification
User.hasMany(Notification, {
  foreignKey: 'MaNguoiDung',
  as: 'ThongBao',
  onDelete: 'CASCADE'
});
Notification.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// User có nhiều ActivityLog
User.hasMany(ActivityLog, {
  foreignKey: 'MaNguoiDung',
  as: 'NhatKiHoatDong',
  onDelete: 'SET NULL'
});
ActivityLog.belongsTo(User, {
  foreignKey: 'MaNguoiDung',
  as: 'NguoiDung'
});

// ==================== QUAN HỆ MOVIE ====================
// Movie có nhiều Comment
Movie.hasMany(Comment, {
  foreignKey: 'MaPhim',
  as: 'BinhLuan',
  onDelete: 'CASCADE'
});
Comment.belongsTo(Movie, {
  foreignKey: 'MaPhim',
  as: 'Phim'
});

// Comment có thể có Comment cha (self-referencing)
Comment.belongsTo(Comment, {
  foreignKey: 'MaBinhLuanCha',
  as: 'BinhLuanCha',
  onDelete: 'CASCADE'
});
Comment.hasMany(Comment, {
  foreignKey: 'MaBinhLuanCha',
  as: 'TraLoi',
  onDelete: 'CASCADE'
});

// Movie có nhiều Rating
Movie.hasMany(Rating, {
  foreignKey: 'MaPhim',
  as: 'DanhGia',
  onDelete: 'CASCADE'
});
Rating.belongsTo(Movie, {
  foreignKey: 'MaPhim',
  as: 'Phim'
});

// Movie có nhiều Episode
Movie.hasMany(Episode, {
  foreignKey: 'MaPhim',
  as: 'TapPhim',
  onDelete: 'CASCADE'
});
Episode.belongsTo(Movie, {
  foreignKey: 'MaPhim',
  as: 'Phim'
});

// Movie có nhiều WatchHistory
Movie.hasMany(WatchHistory, {
  foreignKey: 'MaPhim',
  as: 'LichSuXem',
  onDelete: 'CASCADE'
});
WatchHistory.belongsTo(Movie, {
  foreignKey: 'MaPhim',
  as: 'Phim'
});

// Episode có nhiều WatchHistory
Episode.hasMany(WatchHistory, {
  foreignKey: 'MaTapPhim',
  as: 'LichSuXem',
  onDelete: 'SET NULL'
});
WatchHistory.belongsTo(Episode, {
  foreignKey: 'MaTapPhim',
  as: 'TapPhim'
});

// Movie có nhiều Favorite
Movie.hasMany(Favorite, {
  foreignKey: 'MaPhim',
  as: 'YeuThich',
  onDelete: 'CASCADE'
});
Favorite.belongsTo(Movie, {
  foreignKey: 'MaPhim',
  as: 'Phim'
});

// Movie có nhiều WatchLater
Movie.hasMany(WatchLater, {
  foreignKey: 'MaPhim',
  as: 'XemSau',
  onDelete: 'CASCADE'
});
WatchLater.belongsTo(Movie, {
  foreignKey: 'MaPhim',
  as: 'Phim'
});

// ==================== QUAN HỆ NHIỀU-NHIỀU ====================
// Movie - Genre (Phim - Thể loại)
Movie.belongsToMany(Genre, {
  through: 'PHIM_THELOAI',
  foreignKey: 'MaPhim',
  otherKey: 'MaTheLoai',
  as: 'TheLoai',
  timestamps: false
});
Genre.belongsToMany(Movie, {
  through: 'PHIM_THELOAI',
  foreignKey: 'MaTheLoai',
  otherKey: 'MaPhim',
  as: 'Phim',
  timestamps: false
});

// Movie - Country (Phim - Quốc gia)
Movie.belongsToMany(Country, {
  through: 'PHIM_QUOCGIA',
  foreignKey: 'MaPhim',
  otherKey: 'MaQuocGia',
  as: 'QuocGia',
  timestamps: false
});
Country.belongsToMany(Movie, {
  through: 'PHIM_QUOCGIA',
  foreignKey: 'MaQuocGia',
  otherKey: 'MaPhim',
  as: 'Phim',
  timestamps: false
});

// Movie - Actor (Phim - Diễn viên)
Movie.belongsToMany(Actor, {
  through: 'PHIM_DIENVIEN',
  foreignKey: 'MaPhim',
  otherKey: 'MaDienVien',
  as: 'DienVien',
  timestamps: false
});
Actor.belongsToMany(Movie, {
  through: 'PHIM_DIENVIEN',
  foreignKey: 'MaDienVien',
  otherKey: 'MaPhim',
  as: 'Phim',
  timestamps: false
});

// Movie - Director (Phim - Đạo diễn)
Movie.belongsToMany(Director, {
  through: 'PHIM_DAODIEN',
  foreignKey: 'MaPhim',
  otherKey: 'MaDaoDien',
  as: 'DaoDien',
  timestamps: false
});
Director.belongsToMany(Movie, {
  through: 'PHIM_DAODIEN',
  foreignKey: 'MaDaoDien',
  otherKey: 'MaPhim',
  as: 'Phim',
  timestamps: false
});

// ==================== QUAN HỆ SUBSCRIPTION & PAYMENT ====================
// User có quan hệ với Plan qua MaGoiDichVu
User.belongsTo(Plan, {
  foreignKey: 'MaGoiDichVu',
  as: 'GoiDichVu'
});
Plan.hasMany(User, {
  foreignKey: 'MaGoiDichVu',
  as: 'NguoiDung'
});

// Subscription có quan hệ với Plan
Subscription.belongsTo(Plan, {
  foreignKey: 'MaGoiDichVu',
  as: 'GoiDichVu'
});
Plan.hasMany(Subscription, {
  foreignKey: 'MaGoiDichVu',
  as: 'DangKy',
  onDelete: 'SET NULL'
});

// Subscription có nhiều Payment
Subscription.hasMany(Payment, {
  foreignKey: 'MaDangKy',
  as: 'ThanhToan',
  onDelete: 'SET NULL'
});
Payment.belongsTo(Subscription, {
  foreignKey: 'MaDangKy',
  as: 'DangKyGoi'
});

// ==================== QUAN HỆ COUNTRY ====================
// Country có nhiều Actor
Country.hasMany(Actor, {
  foreignKey: 'MaQuocGia',
  as: 'DienVien',
  onDelete: 'SET NULL'
});
Actor.belongsTo(Country, {
  foreignKey: 'MaQuocGia',
  as: 'QuocGia'
});

// Country có nhiều Director
Country.hasMany(Director, {
  foreignKey: 'MaQuocGia',
  as: 'DaoDien',
  onDelete: 'SET NULL'
});
Director.belongsTo(Country, {
  foreignKey: 'MaQuocGia',
  as: 'QuocGia'
});

// ==================== EXPORT TẤT CẢ MODELS ====================
module.exports = {
  User,
  Movie,
  Comment,
  Rating,
  Episode,
  WatchHistory,
  Favorite,
  WatchLater,
  Subscription,
  Payment,
  Notification,
  Plan,
  Category,
  ActivityLog,
  Genre,
  Country,
  Actor,
  Director
};
