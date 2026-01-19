const { User, WatchHistory, Favorite, WatchLater, Movie } = require('../models');

exports.getProfile = async (MaNguoiDung) => {
  const user = await User.findByPk(MaNguoiDung, {
    attributes: { exclude: ['MatKhau'] }
  });
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  return {
    id: user.MaNguoiDung,
    email: user.Email,
    fullName: user.HoTen,
    avatar: user.AnhDaiDien,
    phone: user.SoDienThoai,
    role: user.VaiTro,
    subscriptionStatus: user.TrangThaiDangKy,
    subscriptionEndDate: user.NgayKetThucDangKy,
    emailVerified: user.EmailDaXacThuc,
    isActive: user.TrangThaiHoatDong,
    createdAt: user.NgayTao,
    updatedAt: user.NgayCapNhat
  };
};

exports.updateProfile = async (MaNguoiDung, data) => {
  const user = await User.findByPk(MaNguoiDung);
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  const { fullName, phone, avatar, subscriptionStatus, subscriptionEndDate } = data;
  
  const updateData = {
    HoTen: fullName,
    SoDienThoai: phone,
    AnhDaiDien: avatar
  };

  // Allow admin or system to update subscription fields
  if (subscriptionStatus) {
    updateData.TrangThaiDangKy = subscriptionStatus;
  }
  if (subscriptionEndDate) {
    updateData.NgayKetThucDangKy = subscriptionEndDate;
  }

  await user.update(updateData);
  
  return {
    id: user.MaNguoiDung,
    email: user.Email,
    fullName: user.HoTen,
    phone: user.SoDienThoai,
    avatar: user.AnhDaiDien,
    role: user.VaiTro,
    subscriptionStatus: user.TrangThaiDangKy,
    subscriptionEndDate: user.NgayKetThucDangKy,
    emailVerified: user.EmailDaXacThuc,
    isActive: user.TrangThaiHoatDong,
    createdAt: user.NgayTao
  };
};

exports.changePassword = async (MaNguoiDung, currentPassword, newPassword) => {
  const user = await User.findByPk(MaNguoiDung);
  
  if (!user) {
    throw new Error('Không tìm thấy người dùng');
  }
  
  // Demo behavior: allow change when currentPassword is empty (OTP login flow)
  if (currentPassword) {
    const isValidPassword = await user.comparePassword(currentPassword);
    if (!isValidPassword) {
      throw new Error('Mật khẩu hiện tại không đúng');
    }
  }
  
  user.MatKhau = newPassword;
  await user.save();
};

exports.getWatchHistory = async (MaNguoiDung, page, limit) => {
  const offset = (page - 1) * limit;
  
  const { rows, count } = await WatchHistory.findAndCountAll({
    where: { MaNguoiDung: MaNguoiDung },
    include: [{
      model: Movie,
      as: 'Phim',
      attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster', 'NgayPhatHanh']
    }],
    order: [['LanXemCuoi', 'DESC']],
    limit,
    offset
  });
  
  return {
    history: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.getFavorites = async (MaNguoiDung, page, limit) => {
  const offset = (page - 1) * limit;
  
  const { rows, count} = await Favorite.findAndCountAll({
    where: { MaNguoiDung: MaNguoiDung },
    include: [{
      model: Movie,
      as: 'Phim',
      attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster', 'NgayPhatHanh', 'DiemDanhGia']
    }],
    order: [['NgayTao', 'DESC']],
    limit,
    offset
  });
  
  return {
    favorites: rows.map(f => f.Phim),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.addFavorite = async (MaNguoiDung, MaPhim) => {
  const movie = await Movie.findByPk(MaPhim);
  if (!movie) {
    throw new Error('Không tìm thấy phim');
  }
  
  await Favorite.findOrCreate({
    where: { MaNguoiDung: MaNguoiDung, MaPhim: MaPhim }
  });
};

exports.removeFavorite = async (MaNguoiDung, MaPhim) => {
  await Favorite.destroy({
    where: { MaNguoiDung: MaNguoiDung, MaPhim: MaPhim }
  });
};

exports.getWatchLater = async (MaNguoiDung, page, limit) => {
  const offset = (page - 1) * limit;
  
  const { rows, count } = await WatchLater.findAndCountAll({
    where: { MaNguoiDung: MaNguoiDung },
    include: [{
      model: Movie,
      as: 'Phim',
      attributes: ['MaPhim', 'TieuDe', 'DuongDanPoster', 'NgayPhatHanh']
    }],
    order: [['NgayTao', 'DESC']],
    limit,
    offset
  });
  
  return {
    watchLater: rows.map(w => w.movie),
    pagination: {
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit)
    }
  };
};

exports.addWatchLater = async (MaNguoiDung, MaPhim) => {
  const movie = await Movie.findByPk(MaPhim);
  if (!movie) {
    throw new Error('Không tìm thấy phim');
  }
  
  await WatchLater.findOrCreate({
    where: { MaNguoiDung: MaNguoiDung, MaPhim: MaPhim }
  });
};

exports.removeWatchLater = async (MaNguoiDung, MaPhim) => {
  await WatchLater.destroy({
    where: { MaNguoiDung: MaNguoiDung, MaPhim: MaPhim }
  });
};