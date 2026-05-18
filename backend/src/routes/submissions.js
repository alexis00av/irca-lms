// =============================================
// Rutas de Entregas de Tareas - IRCA LMS
// =============================================

const { Router } = require('express');
const {
  entregarTarea,
  listarEntregasPorTarea,
  calificarEntrega,
  misNotas,
  misTareas,
} = require('../controllers/submissionController');
const { verificarToken, verificarRol } = require('../middleware/auth');
const { middlewareSubidaTarea } = require('../middleware/upload');

const router = Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// GET  /api/entregas/mis-notas  → Libreta de calificaciones (Estudiante)
router.get('/mis-notas', verificarRol('ESTUDIANTE'), misNotas);

// GET  /api/entregas/mis-tareas → Tareas con estado (Estudiante)
router.get('/mis-tareas', verificarRol('ESTUDIANTE'), misTareas);

// POST /api/entregas/:tareaId   → Entregar tarea con archivo adjunto (Estudiante)
// middlewareSubidaTarea valida: tipo (.pdf/.docx/.jpg/.png) y tamaño (max 10 MB)
router.post('/:tareaId', verificarRol('ESTUDIANTE'), middlewareSubidaTarea, entregarTarea);

// GET  /api/entregas/tarea/:tareaId → Ver todas las entregas de una tarea (Docente/Admin)
router.get('/tarea/:tareaId', verificarRol('ADMIN', 'DOCENTE'), listarEntregasPorTarea);

// PATCH /api/entregas/:entregaId/calificar → Calificar entrega (Docente/Admin)
router.patch('/:entregaId/calificar', verificarRol('ADMIN', 'DOCENTE'), calificarEntrega);

module.exports = router;
