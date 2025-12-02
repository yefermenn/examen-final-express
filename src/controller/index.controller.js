import { Router } from "express";
import { connection } from "../services/mongoDb.service.js";
const route = Router();

route.get("/", async (req, res ) => {
    try {
        const conn = await connection();
        const resul = await conn.collection("tournament").find({}).toArray();
        console.log(resul);
        res.send(resul);
    } catch (ex) {
        console.error("Error:", ex);
        res.status(500).json({ error: ex.message });
    }
})

route.post("/", async (req, res ) => {
    try {
        const conn = await connection();
        const resutlt = await conn.collection("tournament").insertOne(req.body);
        res.send(resutlt);
    } catch (ex) {
        console.error("Error:", ex);
        res.status(500).json({ error: ex.message });
    }
})

route.post("/many", async (req, res ) => {
    try {
        const conn = await connection();
        const resutlt = await conn.collection("tournament").insertMany(req.body);
        res.send(resutlt);
    } catch (ex) {
        console.error("Error:", ex);
        res.status(500).json({ error: ex.message });
    }
})

route.get("/filter", async (req, res ) => {
    try {
        const conn = await connection();
        const resutlt = await conn.collection("tournament").find({
            "status" : { "$exists": false }
        }).toArray();
        res.send(resutlt);
    } catch (ex) {
        console.error("Error:", ex);
        res.status(500).json({ error: ex.message });
    }
})

route.get("/filters", async (req,res) => {
    try {
        // { name : value }
        let data = req.query;
        if(Object.keys(data).length === 0){ return res.send([])}
        if(typeof data.year !== "undefined"){
            data.year = parseInt(data.year)
        }
        const conn = await connection();
        const resutlt = await conn.collection("tournament").find(data).toArray();
        res.send(resutlt);
    } catch (ex) {
        console.error("Error:", ex);
        res.status(500).json({ error: ex.message });
    }
})

export default route;