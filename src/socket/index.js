const socketIO = require('socket.io');
const jwt = require('../utils/jwt');

let io;

const initializeSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Middleware xác thực
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      // Cho phép người dùng khách chỉ đọc
      socket.userId = null;
      socket.userRole = 'guest';
      return next();
    }

    try {
      const decoded = jwt.verifyAccessToken(token);
      socket.userId = decoded.MaNguoiDung || decoded.id;
      socket.userEmail = decoded.Email || decoded.email;
      socket.userRole = decoded.VaiTro || decoded.role;
      next();
    } catch (error) {
      next(new Error('Xác thực thất bại'));
    }
  });

  // Bộ xử lý kết nối
  io.on('connection', (socket) => {
    const logger = require('../utils/logger');
    logger.debug(`Người dùng kết nối: ${socket.id} (ID người dùng: ${socket.userId || 'khách'})`);

    // Tham gia phòng phim
    socket.on('join-movie', (movieId) => {
      socket.join(`movie:${movieId}`);
      logger.debug(`Người dùng ${socket.userId || 'khách'} tham gia movie:${movieId}`);
      
      // Phát sóng đến phòng
      socket.to(`movie:${movieId}`).emit('user-joined', {
        userId: socket.userId,
        timestamp: new Date()
      });
    });

    // Rời khỏi phòng phim
    socket.on('leave-movie', (movieId) => {
      socket.leave(`movie:${movieId}`);
      logger.debug(`Người dùng ${socket.userId || 'khách'} rời khỏi movie:${movieId}`);
    });

    // Bình luận mới
    socket.on('new-comment', async (data) => {
      const { movieId, content, parentId } = data;
      
      if (!socket.userId) {
        socket.emit('error', { message: 'Bạn cần đăng nhập để bình luận' });
        return;
      }

      try {
        // Lưu bình luận vào cơ sở dữ liệu
        const commentService = require('../services/commentService');
        const comment = await commentService.createComment({
          movieId,
          userId: socket.userId,
          content,
          parentId
        });

        // Phát sóng đến tất cả người dùng trong phòng
        io.to(`movie:${movieId}`).emit('comment-created', {
          comment: {
            ...comment.toJSON(),
            user: {
              id: socket.userId,
              email: socket.userEmail
            }
          },
          timestamp: new Date()
        });

        logger.debug(`Bình luận mới trong movie:${movieId} từ người dùng:${socket.userId}`);
      } catch (error) {
        logger.error('Lỗi tạo bình luận:', error);
        socket.emit('error', { message: error.message });
      }
    });

    // Chỉnh sửa bình luận
    socket.on('edit-comment', async (data) => {
      const { commentId, content } = data;
      
      if (!socket.userId) {
        socket.emit('error', { message: 'Không được phép' });
        return;
      }

      try {
        const commentService = require('../services/commentService');
        const comment = await commentService.updateComment(commentId, socket.userId, content);

        // Lấy ID phim từ bình luận
        const movieId = comment.MaPhim || comment.movieId;

        // Phát sóng đến phòng
        io.to(`movie:${movieId}`).emit('comment-updated', {
          commentId,
          content,
          isEdited: true,
          timestamp: new Date()
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Xóa bình luận
    socket.on('delete-comment', async (data) => {
      const { commentId, movieId } = data;
      
      if (!socket.userId) {
        socket.emit('error', { message: 'Không được phép' });
        return;
      }

      try {
        const commentService = require('../services/commentService');
        await commentService.deleteComment(commentId, socket.userId, socket.userRole);

        // Phát sóng đến phòng
        io.to(`movie:${movieId}`).emit('comment-deleted', {
          commentId,
          timestamp: new Date()
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Chỉ báo đang gõ
    socket.on('typing-start', (data) => {
      const { movieId } = data;
      socket.to(`movie:${movieId}`).emit('user-typing', {
        userId: socket.userId,
        email: socket.userEmail
      });
    });

    socket.on('typing-stop', (data) => {
      const { movieId } = data;
      socket.to(`movie:${movieId}`).emit('user-stop-typing', {
        userId: socket.userId
      });
    });

    // Đánh giá mới
    socket.on('new-rating', async (data) => {
      const { movieId, rating } = data;
      
      if (!socket.userId) {
        socket.emit('error', { message: 'Không được phép' });
        return;
      }

      try {
        const ratingService = require('../services/ratingService');
        const result = await ratingService.createOrUpdateRating(movieId, socket.userId, rating);

        // Phát sóng đánh giá trung bình mới cho tất cả người dùng
        io.to(`movie:${movieId}`).emit('rating-updated', {
          movieId,
          average: result.movieStats.average,
          count: result.movieStats.count,
          timestamp: new Date()
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Số lượng người dùng trực tuyến
    socket.on('get-online-count', (movieId) => {
      const room = io.sockets.adapter.rooms.get(`movie:${movieId}`);
      const count = room ? room.size : 0;
      
      socket.emit('online-count', {
        movieId,
        count
      });
    });

    // Ngắt kết nối
    socket.on('disconnect', (reason) => {
      logger.debug(`Người dùng ngắt kết nối: ${socket.id} - Lý do: ${reason}`);
    });

    // Xử lý lỗi
    socket.on('error', (error) => {
      logger.error('Lỗi Socket:', error);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io chưa được khởi tạo');
  }
  return io;
};

module.exports = { initializeSocket, getIO };