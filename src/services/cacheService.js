const Redis = require('ioredis');

let redisClient = null;

// Initialize Redis client
const initRedis = () => {
  if (!redisClient) {
    redisClient = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      }
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis connected');
    });
  }
  return redisClient;
};

// Lấy dữ liệu từ cache
exports.get = async (key) => {
  try {
    const client = initRedis();
    const data = await client.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
};

// Set data to cache
exports.set = async (key, value, expireTime = 3600) => {
  try {
    const client = initRedis();
    await client.setex(key, expireTime, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Cache set error:', error);
    return false;
  }
};

// Xóa dữ liệu khỏi cache
exports.del = async (key) => {
  try {
    const client = initRedis();
    await client.del(key);
    return true;
  } catch (error) {
    console.error('Cache delete error:', error);
    return false;
  }
};

// Xóa toàn bộ cache
exports.clearAll = async () => {
  try {
    const client = initRedis();
    await client.flushall();
    return true;
  } catch (error) {
    console.error('Cache clear error:', error);
    return false;
  }
};

// Cache helper for functions
exports.cacheWrapper = async (key, fetchFunction, expireTime = 3600) => {
  const cachedData = await this.get(key);
  
  if (cachedData) {
    return cachedData;
  }
  
  const freshData = await fetchFunction();
  await this.set(key, freshData, expireTime);
  
  return freshData;
};