const { Comment, User } = require('../models');
const logger = require('../utils/logger');
const { resolveMovie } = require('./movieResolver');

// Helper: Map User to English
const mapUser = (user) => {
  if (!user) return null;
  return {
    id: user.MaNguoiDung,
    fullName: user.HoTen,
    avatar: user.AnhDaiDien,
    email: user.Email
  };
};

// Helper: Map Comment to English
const mapComment = (comment) => {
  if (!comment) return null;
  const data = comment.toJSON ? comment.toJSON() : comment;
  return {
    id: data.MaBinhLuan,
    movieId: data.MaPhim,
    userId: data.MaNguoiDung,
    parentCommentId: data.MaBinhLuanCha,
    content: data.NoiDung,
    rating: data.DiemDanhGia,
    isEdited: data.DaChinhSua,
    status: data.TrangThai,
    likesCount: data.SoLuotThich,
    createdAt: data.NgayTao,
    updatedAt: data.NgayCapNhat,
    user: data.NguoiDung ? mapUser(data.NguoiDung) : null,
    replies: data.TraLoi?.map(reply => ({
      id: reply.MaBinhLuan,
      movieId: reply.MaPhim,
      userId: reply.MaNguoiDung,
      parentCommentId: reply.MaBinhLuanCha,
      content: reply.NoiDung,
      rating: reply.DiemDanhGia,
      isEdited: reply.DaChinhSua,
      status: reply.TrangThai,
      likesCount: reply.SoLuotThich,
      createdAt: reply.NgayTao,
      updatedAt: reply.NgayCapNhat,
      user: reply.NguoiDung ? mapUser(reply.NguoiDung) : null
    }))
  };
};

exports.getComments = async (MaPhim, page, limit) => {
  try {
    const offset = (page - 1) * limit;

    const movie = await resolveMovie(MaPhim);
    if (!movie) {
      const err = new Error('Không tìm thấy phim');
      err.statusCode = 404;
      throw err;
    }

    const { rows, count } = await Comment.findAndCountAll({
      where: { 
        MaPhim: movie.MaPhim, 
        MaBinhLuanCha: null,
        TrangThai: 'approved' // Chỉ hiển thị bình luận đã duyệt
      },
      include: [
        {
          model: User,
          as: 'NguoiDung',
          attributes: ['MaNguoiDung', 'HoTen', 'AnhDaiDien', 'Email']
        },
        {
          model: Comment,
          as: 'TraLoi',
          include: [{
            model: User,
            as: 'NguoiDung',
            attributes: ['MaNguoiDung', 'HoTen', 'AnhDaiDien', 'Email']
          }],
          order: [['NgayTao', 'ASC']]
        }
      ],
      order: [['NgayTao', 'DESC']],
      offset,
      limit
    });

    return {
      comments: rows.map(comment => mapComment(comment)),
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    logger.error('Error in getComments:', error);
    throw error;
  }
};

exports.createComment = async ({ MaPhim, MaNguoiDung, content, MaBinhLuanCha, rating }) => {
  const movie = await resolveMovie(MaPhim);
  if (!movie) {
    const err = new Error('Không tìm thấy phim');
    err.statusCode = 404;
    throw err;
  }
  
  // Kiểm tra nội dung
  if (!content || !content.trim()) {
    throw new Error('Nội dung bình luận không được để trống');
  }
  
  if (MaBinhLuanCha) {
    const parentComment = await Comment.findByPk(MaBinhLuanCha);
    if (!parentComment) {
      const err = new Error('Không tìm thấy bình luận cha');
      err.statusCode = 404;
      throw err;
    }
  }
  
  const comment = await Comment.create({
    MaPhim: movie.MaPhim,
    MaNguoiDung: MaNguoiDung,
    NoiDung: content,
    MaBinhLuanCha: MaBinhLuanCha || null,
    DiemDanhGia: typeof rating === 'number' ? rating : null,
    TrangThai: 'approved' // Tạm tự động duyệt
  });
  
  const commentWithUser = await Comment.findByPk(comment.MaBinhLuan, {
    include: [{
      model: User,
      as: 'NguoiDung',
      attributes: ['MaNguoiDung', 'HoTen', 'AnhDaiDien', 'Email']
    }]
  });
  
  return mapComment(commentWithUser);
};

exports.updateComment = async (MaBinhLuan, MaNguoiDung, content) => {
  const comment = await Comment.findByPk(MaBinhLuan);
  
  if (!comment) {
    const err = new Error('Không tìm thấy bình luận');
    err.statusCode = 404;
    throw err;
  }
  
  if (comment.MaNguoiDung !== MaNguoiDung) {
    const err = new Error('Bạn không có quyền sửa bình luận này');
    err.statusCode = 403;
    throw err;
  }
  
  await comment.update({
    NoiDung: content,
    DaChinhSua: true
  });
  
  return comment;
};

exports.deleteComment = async (MaBinhLuan, MaNguoiDung, userRole) => {
  const comment = await Comment.findByPk(MaBinhLuan);
  
  if (!comment) {
    const err = new Error('Không tìm thấy bình luận');
    err.statusCode = 404;
    throw err;
  }
  
  // Admin xóa mọi bình luận; user chỉ xóa của mình
  if (userRole !== 'admin' && comment.MaNguoiDung !== MaNguoiDung) {
    const err = new Error('Bạn không có quyền xóa bình luận này');
    err.statusCode = 403;
    throw err;
  }
  
  await comment.destroy();
};

exports.likeComment = async (MaBinhLuan, MaNguoiDung) => {
  const comment = await Comment.findByPk(MaBinhLuan);
  
  if (!comment) {
    const err = new Error('Kh�ng t�m th?y b�nh lu?n');
    err.statusCode = 404;
    throw err;
  }
  
  // Increment like count
  await comment.increment('SoLuotThich', { by: 1 });
  
  // Reload to get updated count
  await comment.reload();
  
  return {
    commentId: comment.MaBinhLuan,
    likesCount: comment.SoLuotThich
  };
};
