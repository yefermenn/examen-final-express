import express from 'express';
import estudianteController from '../controller/estudiante.controller.js';
import { authMiddleware } from '../middleware/token.middleware.js';

const router = express.Router();

// Todas las rutas de estudiantes requieren autenticación con JWT Bearer token
router.use(authMiddleware);

// Crear estudiante
router.post('/', estudianteController.crearEstudiante);

// Listar todos los estudiantes
router.get('/', estudianteController.listarEstudiantes);

// Listar estudiantes por curso (por nombre)
router.get('/curso/:nombreCurso', estudianteController.listarEstudiantesPorCurso);

// Obtener curso de estudiante (por nombre)
router.get('/:nombreEstudiante/curso', estudianteController.obtenerCursoDeEstudiante);

// Obtener estudiante por ID
router.get('/:id', estudianteController.obtenerEstudiantePorId);

export default router;
