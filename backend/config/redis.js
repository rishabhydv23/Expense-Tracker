import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

const redisClient = createClient({
    url: redisUrl,
    socket: {
        connectTimeout: 3000,
        reconnectStrategy: (retries) => {
            if (retries > 2) {
                return false;
            }
            return Math.min(retries * 500, 2000);
        }
    }
});

redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err.message);
});

redisClient.on('connect', () => {
    console.log('Connected to Redis');
});

redisClient.on('reconnecting', () => {
    console.log('Reconnecting to Redis...');
});

export const connectRedis = async () => {
    if (process.env.VERCEL && !process.env.REDIS_URL) {
        return;
    }
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }
    } catch (err) {
        console.warn('Redis connection failed; caching disabled:', err.message);
    }
};

export default redisClient;
