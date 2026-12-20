// Redis 缓存工具 (需要先安装 redis: npm install redis)
let redisClient = null;
let isRedisAvailable = false;

const initRedis = async () => {
  try {
    const redis = require('redis');

    redisClient = redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.error('Redis 重连失败，已达到最大重试次数');
            return new Error('Redis 连接失败');
          }
          return Math.min(retries * 100, 3000);
        }
      }
    });

    redisClient.on('error', (err) => {
      console.error('Redis 错误:', err.message);
      isRedisAvailable = false;
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis 已连接');
      isRedisAvailable = true;
    });

    redisClient.on('disconnect', () => {
      console.warn('⚠️  Redis 已断开');
      isRedisAvailable = false;
    });

    await redisClient.connect();
    return redisClient;
  } catch (err) {
    console.warn('⚠️  Redis 未安装或连接失败，缓存功能不可用');
    console.warn('   请运行: npm install redis');
    console.warn('   并确保 Redis 服务已启动');
    isRedisAvailable = false;
    return null;
  }
};

const getCache = async (key) => {
  if (!isRedisAvailable || !redisClient) return null;

  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Redis GET 错误:', err.message);
    return null;
  }
};

const setCache = async (key, value, ttl = 300) => {
  if (!isRedisAvailable || !redisClient) return false;

  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('Redis SET 错误:', err.message);
    return false;
  }
};

const deleteCache = async (key) => {
  if (!isRedisAvailable || !redisClient) return false;

  try {
    await redisClient.del(key);
    return true;
  } catch (err) {
    console.error('Redis DEL 错误:', err.message);
    return false;
  }
};

const deleteCachePattern = async (pattern) => {
  if (!isRedisAvailable || !redisClient) return false;

  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
    return true;
  } catch (err) {
    console.error('Redis DEL Pattern 错误:', err.message);
    return false;
  }
};

const flushCache = async () => {
  if (!isRedisAvailable || !redisClient) return false;

  try {
    await redisClient.flushDb();
    return true;
  } catch (err) {
    console.error('Redis FLUSH 错误:', err.message);
    return false;
  }
};

module.exports = {
  initRedis,
  getCache,
  setCache,
  deleteCache,
  deleteCachePattern,
  flushCache,
  isRedisAvailable: () => isRedisAvailable
};
