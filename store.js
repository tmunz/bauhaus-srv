const HASH_KEY = 'bauhaus:combinations';

function createRedisStore(url, token) {
  const { Redis } = require('@upstash/redis');
  const redis = new Redis({ url, token });
  return {
    type: 'redis',
    async increment(key) {
      await redis.hincrby(HASH_KEY, key, 1);
    },
    async counts() {
      return (await redis.hgetall(HASH_KEY)) || {};
    },
  };
}

function createMemoryStore() {
  const counts = {};
  return {
    type: 'memory',
    async increment(key) {
      counts[key] = (counts[key] || 0) + 1;
    },
    async counts() {
      return { ...counts };
    },
  };
}

function createStore(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    return createRedisStore(url, token);
  }
  console.warn('No Redis configured (KV_REST_API_URL / KV_REST_API_TOKEN): using in-memory storage, data is not persisted.');
  return createMemoryStore();
}

module.exports = { createStore, createMemoryStore };
