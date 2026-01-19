const redis = require('redis');

let client = null;

const connectRedis = async () => {
  try {
    // Bỏ qua nếu đã kết nối
    if (client && client.isOpen) {
      return client;
    }

    // Bỏ qua nếu Redis chưa được cấu hình
    if (!process.env.REDIS_HOST) {
      console.log('⚠️  Redis chưa cấu hình, bỏ qua...');
      return null;
    }

    // Tạo Redis client
    client = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error('❌ Redis: Quá nhiều lần thử kết nối lại');
            return new Error('Too many retries');
          }
          return retries * 100;
        }
      },
      password: process.env.REDIS_PASSWORD || undefined
    });

    // Xử lý sự kiện
    client.on('error', (err) => {
      console.error('❌ Redis Lỗi:', err.message);
    });

    client.on('connect', () => {
      console.log('🔌 Redis: Đang kết nối...');
    });

    client.on('ready', () => {
      console.log('✅ Redis: Đã kết nối và sẵn sàng');
    });

    client.on('reconnecting', () => {
      console.log('🔄 Redis: Đang kết nối lại...');
    });

    client.on('end', () => {
      console.log('🔌 Redis: Đã đóng kết nối');
    });

    // Kết nối
    await client.connect();
    
    return client;
  } catch (error) {
    console.error('❌ Redis connection failed:', error.message);
    console.log('⚠️  Running without Redis cache');
    return null;
  }
};

const getRedisClient = () => {
  return client;
};

const disconnectRedis = async () => {
  if (client && client.isOpen) {
    await client.quit();
    client = null;
  }
};

module.exports = {
  connectRedis,
  getRedisClient,
  disconnectRedis
};
