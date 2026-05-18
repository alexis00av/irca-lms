// =============================================
// Rutas de Clases en Vivo - IRCA LMS
// =============================================

const { Router } = require('express');
const {
  obtenerSalaEnVivo,
  guardarMensajeChat,
  obtenerHistorialChat,
} = require('../controllers/liveController');
const { verificarToken } = require('../middleware/auth');

const router = Router();

router.use(verificarToken);

// GET  /api/live/:claseId       → Obtener datos de la sala de Jitsi
router.get('/:claseId', obtenerSalaEnVivo);

// POST /api/live/:claseId/chat  → Guardar mensaje de chat
router.post('/:claseId/chat', guardarMensajeChat);

// GET  /api/live/:claseId/chat  → Obtener historial de chat
router.get('/:claseId/chat', obtenerHistorialChat);

module.exports = router;
