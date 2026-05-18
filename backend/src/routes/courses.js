const { Router } = require('express');
const {
  listarCursos, obtenerCurso, crearCurso, actualizarCurso,
  inscribirEstudiante, desinscribirEstudiante,
  crearTarea, actualizarTarea, eliminarTarea,
  crearClase, actualizarClase, eliminarClase,
  listarEstudiantes,
} = require('../controllers/courseController');
const { verificarToken, verificarRol } = require('../middleware/auth');

const router = Router();
router.use(verificarToken);

// Cursos
router.get('/',    listarCursos);
router.post('/',   verificarRol('ADMIN', 'DOCENTE'), crearCurso);
router.get('/estudiantes', verificarRol('ADMIN', 'DOCENTE'), listarEstudiantes);
router.get('/:id', obtenerCurso);
router.patch('/:id', verificarRol('ADMIN', 'DOCENTE'), actualizarCurso);

// Inscripciones
router.post('/:id/inscribir',                       verificarRol('ADMIN', 'DOCENTE'), inscribirEstudiante);
router.delete('/:id/inscribir/:estudianteId',       verificarRol('ADMIN', 'DOCENTE'), desinscribirEstudiante);

// Tareas
router.post('/:id/tareas',                          verificarRol('ADMIN', 'DOCENTE'), crearTarea);
router.patch('/:cursoId/tareas/:tareaId',           verificarRol('ADMIN', 'DOCENTE'), actualizarTarea);
router.delete('/:cursoId/tareas/:tareaId',          verificarRol('ADMIN', 'DOCENTE'), eliminarTarea);

// Clases
router.post('/:id/clases',                          verificarRol('ADMIN', 'DOCENTE'), crearClase);
router.patch('/:cursoId/clases/:claseId',           verificarRol('ADMIN', 'DOCENTE'), actualizarClase);
router.delete('/:cursoId/clases/:claseId',          verificarRol('ADMIN', 'DOCENTE'), eliminarClase);

module.exports = router;
