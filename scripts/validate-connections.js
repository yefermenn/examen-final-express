import 'dotenv/config';
import { connection } from "../src/services/mongoDb.service.js";
import { getRedisClient } from "../src/services/redis.service.js";

async function validateConnections() {
    console.log("🔍 Validando conexiones locales...\n");
    
    let success = true;
    
    try {
        const mongoDb = await connection();
        console.log("MongoDB conectado");
        console.log(`   Base de datos: ${mongoDb.name}\n`);
    } catch (error) {
        console.error("Error");
        console.error(`   ${error.message}\n`);
        success = false;
    }
    
    // Test Redis
    try {
        const redisClient = await getRedisClient();
        const pong = await redisClient.ping();
        if (pong === 'PONG') {
            console.log("Redis: conectado");
            console.log(`   Respuesta: ${pong}\n`);
            await redisClient.quit();
        }
    } catch (error) {
        console.error("Error: ");
        console.error(`   ${error.message}\n`);
        success = false;
    }
    
    // Resumen
    console.log("═══════════════════════════════════════");
    if (success) {
        console.log("todo correcto");
        process.exit(0);
    }
}

validateConnections();
