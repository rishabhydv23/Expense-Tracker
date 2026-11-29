import redisClient from '../config/redis.js';

/**
 * Get item from Redis cache
 * @param {string} key 
 * @returns {Promise<any|null>}
 */
export async function getCache(key) {
    try {
        if (!redisClient.isOpen) return null;
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (err) {
        console.error(`Cache get error for key "${key}":`, err.message);
        return null;
    }
}

/**
 * Store item in Redis cache with TTL
 * @param {string} key 
 * @param {any} value 
 * @param {number} ttlSeconds Default: 300 seconds (5 minutes)
 */
export async function setCache(key, value, ttlSeconds = 300) {
    try {
        if (!redisClient.isOpen) return;
        await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
    } catch (err) {
        console.error(`Cache set error for key "${key}":`, err.message);
    }
}

/**
 * Delete one or more specific cache keys
 * @param {...string} keys 
 */
export async function deleteCacheKeys(...keys) {
    try {
        if (!redisClient.isOpen) return;
        const filteredKeys = keys.filter(Boolean);
        if (filteredKeys.length === 0) return;
        await redisClient.del(filteredKeys);
    } catch (err) {
        console.error('Cache delete error:', err.message);
    }
}

/**
 * Delete cache keys matching a pattern (e.g. "cache:user:123:*")
 * @param {string} pattern 
 */
export async function deleteCachePattern(pattern) {
    try {
        if (!redisClient.isOpen) return;
        let cursor = '0';
        do {
            const reply = await redisClient.scan(cursor, { MATCH: pattern, COUNT: 100 });
            cursor = reply.cursor.toString();
            const keys = reply.keys;
            if (keys && keys.length > 0) {
                await redisClient.del(keys);
            }
        } while (cursor !== '0');
    } catch (err) {
        console.error(`Cache pattern delete error for pattern "${pattern}":`, err.message);
    }
}

/**
 * Invalidate cache keys related to user expenses and dashboard
 * @param {string} userId 
 */
export async function invalidateUserExpenseCache(userId) {
    if (!userId) return;
    await Promise.all([
        deleteCacheKeys(`cache:user:${userId}:dashboard`, `cache:user:${userId}:expenses`),
        deleteCachePattern(`cache:user:${userId}:expense_overview:*`)
    ]);
}

/**
 * Invalidate cache keys related to user incomes and dashboard
 * @param {string} userId 
 */
export async function invalidateUserIncomeCache(userId) {
    if (!userId) return;
    await Promise.all([
        deleteCacheKeys(`cache:user:${userId}:dashboard`, `cache:user:${userId}:incomes`),
        deleteCachePattern(`cache:user:${userId}:income_overview:*`)
    ]);
}
