import { MongoClient } from "mongodb";

let mongoUrl = process.env.MONGODB_URL || "mongodb://localhost:27017/casa_apuestas";

if (mongoUrl.includes('://mongodb') || mongoUrl.includes('@mongodb') || mongoUrl.includes('mongodb:27017')) {
    mongoUrl = mongoUrl.replace('://mongodb', '://localhost').replace('@mongodb', '@localhost').replace('mongodb:27017', 'localhost:27017');
}
const client = new MongoClient(mongoUrl);

export const connection = async () => {
    try {
        await client.connect();
        return client.db(process.env.MONGODB_DB || "casa_apuestas");
    } catch (ex) {
        console.log("Error: ", ex.message);
        throw ex;
    }
}