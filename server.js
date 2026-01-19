const logger = require('./src/utils/logger');
const http = require('http');
const app = require('./src/app');
const sequelize = require('./src/config/database');
const { initializeSocket } = require('./src/socket');
const { connectRedis } = require('./src/config/redis');

// Kiểm tra các biến môi trường bắt buộc
const requiredEnvVars = [
  'JWT_SECRET',
  'DB_HOST',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME'
];

const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingEnvVars.length > 0) {
  logger.error(`❌ Thiếu các biến môi trường bắt buộc: ${missingEnvVars.join(', ')}`);
  logger.error('Vui lòng kiểm tra file .env và đảm bảo tất cả các biến được thiết lập.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

// Tạo HTTP server
const server = http.createServer(app);

// Khởi tạo Socket.io
initializeSocket(server);

const startServer = async () => {
  try {
    // Kết nối cơ sở dữ liệu nếu không ở chế độ test
    if (process.env.TEST_MODE !== 'true') {
      await sequelize.authenticate();
      logger.info('Cơ sở dữ liệu đã kết nối thành công');

      // Tùy chọn: đồng bộ hóa models với DB khi được bật
      if (process.env.DB_SYNC_ON_START === 'true') {
        await sequelize.sync({ alter: true });
        logger.info('Models đã được đồng bộ hóa (alter: true)');
      }
    } else {
      logger.warn('Chạy mà không có cơ sở dữ liệu (chế độ test)');
    }

    // Kết nối với Redis (tùy chọn)
    await connectRedis();

    // Khởi động server
    await new Promise((resolve, reject) => {
      server.listen(PORT, (err) => {
        if (err) {
          reject(err);
        } else {
          logger.info(`Server đang chạy trên cổng ${PORT}`);
          logger.info(`Socket.io đã được khởi tạo`);
          logger.info(`Môi trường: ${process.env.NODE_ENV}`);
          logger.info(`URL Frontend: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
          resolve();
        }
      });

      // Xử lý lỗi không bắt được
      server.on('error', (error) => {
        logger.error('Lỗi máy chủ:', error);
        reject(error);
      });
    });

  } catch (error) {
    logger.error('Không thể khởi động máy chủ:', error);
    process.exit(1);
  }
};

// Xử lý các lỗi promise không bắt được
process.on('unhandledRejection', (error) => {
  logger.error('Lỗi Promise chưa được xử lý:', error);
  logger.error('Stack trace:', error.stack);
  // Tạm thời comment để debug và xem lỗi
  process.exit(1);
});

startServer();
