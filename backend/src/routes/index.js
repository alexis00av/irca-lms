// =============================================
// Router Principal - IRCA LMS
// Monta todas las rutas bajo el prefijo /api
// =============================================

const { Router } = require('express');
const router = Router();

router.use('/auth', require('./auth'));
router.use('/cursos', require('./courses'));
router.use('/entregas', require('./submissions'));
router.use('/live', require('./live'));

module.exports = router;
