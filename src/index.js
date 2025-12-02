import 'dotenv/config';
import express from "express"
import cors from "cors"
import IndexRoute from "./router/index.route.js"
import {db} from "./services/firebase.service.js"
import authRoutes from "./router/auth.route.js"

import cursoRoutes from "./router/curso.route.js"
import estudianteRoutes from "./router/estudiante.route.js"
import { authMiddleware } from "./middleware/token.middleware.js"

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  if (req.method === 'OPTIONS') return next();
  if (req.method === 'POST' && req.path === '/auth/login') return next();
  if (req.method === 'POST' && req.path === '/auth/verify-otp') return next();

  return authMiddleware(req, res, next);
});

app.use(IndexRoute)

app.use("/api/auth", authRoutes)
app.use("/api/cursos", cursoRoutes)
app.use("/api/estudiantes", estudianteRoutes)


app.get("/", (req, res) => {
  res.json({ 
    mensaje: 'API funcionando correctamente',
    endpoints: {
      autenticacion: {
        login: 'POST /api/auth/login',
        verifyOtp: 'POST /api/auth/verify-otp',
        profile: 'GET /api/auth/profile (requiere Bearer token)'
      },
      protegidos: {
        cursos: {
          crear: 'POST /api/cursos (requiere Bearer token)',
          listar: 'GET /api/cursos (requiere Bearer token)',
          buscar: 'GET /api/cursos/buscar/:nombre (requiere Bearer token)'
        },
        estudiantes: {
          crear: 'POST /api/estudiantes (requiere Bearer token)', 
          listar: 'GET /api/estudiantes (requiere Bearer token)',
          porCurso: 'GET /api/estudiantes/curso/:nombreCurso (requiere Bearer token)',
          cursoDeEstudiante: 'GET /api/estudiantes/:nombreEstudiante/curso (requiere Bearer token)'
        }
      },
      heredados: {
        usuarios: '/usuario',
        saveFirebase: '/saveFirebase'
      }
    }
  });
});


app.get("/saveFirebase" , async (req, res) =>{
    try{
        const docRef = await db.collection("users").add({
            nombre: "Jefersson Camilo",
            apellido: "Alvarez Sanchez",
            correo: "jcalvarezs@ufpso.edu.co"
        });

        res.status(200).json({
            success: true,
            docRef
        })
    }catch(ex){
        console.log(ex);
        console.log("ERRRROOOOORRR");
        res.send("error");
    }
})

app.get("/usuario", async (req, res) => {
    const snapshot = await db.collection("users").get()
    console.log(snapshot.docs);

    const users = snapshot.docs.map(res => ({
        id: res.id, ...res.data()
    }))

    res.json(users)
})

app.listen(3000, ()=> {
    console.log("Servidor corriendo en http://localhost:3000");
})
