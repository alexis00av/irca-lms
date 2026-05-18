const { Router } = require('express');
const { registro, login, obtenerPerfil, actualizarPerfil } = require('../controllers/authController');
const { verificarToken } = require('../middleware/auth');

const router = Router();

router.post('/registro',  registro);
router.post('/login',     login);
router.get('/perfil',     verificarToken, obtenerPerfil);
router.put('/perfil',     verificarToken, actualizarPerfil);

module.exports = router;
