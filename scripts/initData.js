import 'dotenv/config';
import { MongoClient } from "mongodb";
import bcryptjs from "bcryptjs";

const client = new MongoClient("mongodb://localhost:27017");

const initDatabase = async () => {
    try {
        console.log("Conectando a MongoDB...");
        await client.connect();
        const conn = client.db("casa_apuestas");
        
        await conn.collection("usuario").drop().catch(() => console.log("Colección usuario no existía"));
        await conn.collection("evento").drop().catch(() => console.log("Colección evento no existía"));
        await conn.collection("apuesta").drop().catch(() => console.log("Colección apuesta no existía"));
        
        await conn.createCollection("usuario");
        await conn.createCollection("evento");
        await conn.createCollection("apuesta");
        
        console.log("Base de datos y colecciones creadas correctamente");
        
        const usuarios = [
            {
                nombre: "Admin Sistema",
                correo: "yefersoncamilo3@gmail.com",
                password: "admin123",
                rol: "admin",
                saldo: 500000,
                pais: "Colombia"
            },
            {
                nombre: "Jose Cuello",
                correo: "estudiante1@ejemplo.com",
                password: "password123",
                rol: "estudiante",
                saldo: 100000,
                pais: "Colombia"
            },
            {
                nombre: "Carlos hernandez",
                correo: "profesor@ejemplo.com",
                password: "profesor456",
                rol: "profesor",
                saldo: 250000,
                pais: "España"
            },
            {
                nombre: "Jefersson Alvarez",
                correo: "jcalvarezs@ufpso.edu.co",
                password: "otro123",
                rol: "profesor",
                saldo: 250000,
                pais: "España"
            }
        ];

                const usuarioHash = await Promise.all(
                    usuarios.map(async (user) => {
                        const hashedPassword = await bcryptjs.hash(user.password, 10);
                        return {
                            nombre: user.nombre,
                            correo: user.correo,
                            password: hashedPassword,
                            rol: user.rol,
                            saldo: user.saldo,
                            pais: user.pais,
                            createdAt: new Date(),
                            updatedAt: new Date()
                        };
                    })
                );
        
        const usuariosInsertados = await conn.collection("usuario").insertMany(usuarioHash);
        console.log("Usuarios insertados:", usuariosInsertados.insertedCount);
        
        const eventos = [
            {
                deporte: "fútbol",
                fecha: new Date("2025-10-25"),
                cuota_local: 1.8,
                cuota_empate: 3.2,
                cuota_visitante: 4.5,
                equipos: {
                    local: "Real Madrid",
                    visitante: "Barcelona"
                }
            },
            {
                deporte: "baloncesto", 
                fecha: new Date("2025-10-26"),
                cuota_local: 2.1,
                cuota_empate: null,
                cuota_visitante: 1.9,
                equipos: {
                    local: "Lakers",
                    visitante: "Warriors"
                }
            },
            {
                deporte: "fútbol",
                fecha: new Date("2025-10-27"),
                cuota_local: 2.5,
                cuota_empate: 3.0,
                cuota_visitante: 2.8,
                equipos: {
                    local: "Manchester United",
                    visitante: "Liverpool"
                }
            },
            {
                deporte: "tenis",
                fecha: new Date("2025-10-28"),
                cuota_local: 1.7,
                cuota_empate: null,
                cuota_visitante: 2.1,
                jugadores: {
                    local: "Djokovic",
                    visitante: "Nadal"
                }
            },
            {
                deporte: "baloncesto",
                fecha: new Date("2025-10-29"),
                cuota_local: 1.9,
                cuota_empate: null,
                cuota_visitante: 1.8,
                equipos: {
                    local: "Bulls",
                    visitante: "Celtics"
                }
            }
        ];
        
        const eventosInsertados = await conn.collection("evento").insertMany(eventos);
        console.log("Eventos insertados:", eventosInsertados.insertedCount);
        
        const usuarioIds = Object.values(usuariosInsertados.insertedIds);
        const eventoIds = Object.values(eventosInsertados.insertedIds);
        
        const apuestas = [
            {
                monto: 10000,
                posible_ganancia: 18000,
                estado: "en curso",
                usuario: usuarioIds[0],
                evento: eventoIds[0],
                fecha_apuesta: new Date()
            },
            {
                monto: 15000,
                posible_ganancia: 31500,
                estado: "ganada",
                usuario: usuarioIds[1],
                evento: eventoIds[1],
                fecha_apuesta: new Date()
            },
            {
                monto: 20000,
                posible_ganancia: 50000,
                estado: "perdida",
                usuario: usuarioIds[2],
                evento: eventoIds[2],
                fecha_apuesta: new Date()
            },
            {
                monto: 5000,
                posible_ganancia: 8500,
                estado: "en curso",
                usuario: usuarioIds[3],
                evento: eventoIds[3],
                fecha_apuesta: new Date()
            },
            {
                monto: 25000,
                posible_ganancia: 47500,
                estado: "ganada",
                usuario: usuarioIds[4],
                evento: eventoIds[4],
                fecha_apuesta: new Date()
            }
        ];
        
        const apuestasInsertadas = await conn.collection("apuesta").insertMany(apuestas);
        console.log("Apuestas insertadas:", apuestasInsertadas.insertedCount);
        
        
    } catch (error) {
        console.error("Error:", error);
    } finally {
        await client.close();
    }
};


initDatabase();