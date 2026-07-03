import { Redis } from '@upstash/redis';

let redisClient = null;
const memoryStore = new Map();

// Initialize Upstash Redis if environment variables exist
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  try {
    redisClient = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
    console.log('✅ Upstash Redis initialized successfully.');
  } catch (err) {
    console.warn('⚠️ Upstash Redis init error, falling back to Memory Cache:', err.message);
  }
} else {
  console.log('ℹ️ Upstash Redis env not provided; using fast In-Memory Cache fallback.');
}

export const cacheService = {
  async get(key) {
    if (redisClient) {
      try {
        const val = await redisClient.get(key);
        return typeof val === 'string' ? JSON.parse(val) : val;
      } catch (e) {
        console.error('Redis Get error:', e.message);
      }
    }
    const item = memoryStore.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      memoryStore.delete(key);
      return null;
    }
    return item.value;
  },

  async set(key, value, ttlSeconds = 30) {
    if (redisClient) {
      try {
        await redisClient.set(key, JSON.stringify(value), { ex: ttlSeconds });
        return;
      } catch (e) {
        console.error('Redis Set error:', e.message);
      }
    }
    memoryStore.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  },

  async del(keyPattern) {
    if (redisClient) {
      try {
        if (keyPattern.includes('*')) {
          const keys = await redisClient.keys(keyPattern);
          if (keys && keys.length > 0) {
            await redisClient.del(...keys);
          }
        } else {
          await redisClient.del(keyPattern);
        }
        return;
      } catch (e) {
        console.error('Redis Del error:', e.message);
      }
    }

    // In-memory pattern deletion
    if (keyPattern.includes('*')) {
      const regex = new RegExp('^' + keyPattern.replace(/\*/g, '.*') + '$');
      for (const k of memoryStore.keys()) {
        if (regex.test(k)) memoryStore.delete(k);
      }
    } else {
      memoryStore.delete(keyPattern);
    }
  }
};
