import { createClient } from 'redis';

let redisClient = null;

export const getRedisClient = async () => {
    if (redisClient) {
        return redisClient;
    }

    const envHost = process.env.REDIS_HOST;
    const host = (envHost && envHost !== 'redis') ? envHost : 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379', 10);

    redisClient = createClient({
        socket: {
            host: host,
            port: port
        },
        password: process.env.REDIS_PASSWORD || undefined
    });

    redisClient.on('error', (err) => {
        console.error('Error: ', err);
    });

    redisClient.on('connect', () => {
        console.log(`Conectado a Redis en ${host}:${port}`);
    });

    await redisClient.connect();
    return redisClient;
};

export const storeOTP = async (username, otp) => {
    try {
        const client = await getRedisClient();
        const key = `otp:${username}`;
        const value = JSON.stringify({
            otp,
            expiraEn: 300 // 5 minutos en segundos
        });
        
        // SET con expiración automática
        await client.setEx(key, 300, value);
        return true;
    } catch (error) {
        console.error('Error: ', error);
        throw error;
    }
};

export const getOTP = async (correo) => {
    try {
        const client = await getRedisClient();
        const key = `otp:${correo}`;
        const value = await client.get(key);
        
        if (!value) {
            return null;
        }
        
        return JSON.parse(value);
    } catch (error) {
        console.error('Error: ', error);
        throw error;
    }
};

export const deleteOTP = async (username) => {
    try {
        const client = await getRedisClient();
        const key = `otp:${username}`;
        await client.del(key);
        return true;
    } catch (error) {
        console.error('Error: ', error);
        throw error;
    }
};

export const closeRedis = async () => {
    if (redisClient) {
        await redisClient.quit();
        redisClient = null;
    }
};
