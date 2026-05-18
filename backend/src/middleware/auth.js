// =============================================
// Middleware de Autenticación y Autorización
// Verifica JWT y controla acceso por roles
// =============================================

const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Verifica que el request tenga un JWT válido.
 * Inyecta req.usuario con los datos del usuario autenticado.
 */
const verificarToken = async (req, res, next) => {
  try {
    // Extraer el token del header Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    }

    const token = authHeader.split(' ')[1];

    // Verificar y decodificar el token
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar el usuario en la base de datos para verificar que sigue activo
    const usuario = await prisma.usuario.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        email: true,
        rol: true,
        activo: true,
      },
    });

    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Usuario no encontrado o desactivado.' });
    }

    // Adjuntar datos del usuario al request para los controladores
    req.usuario = usuario;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'La sesión ha expirado. Inicia sesión nuevamente.' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido.' });
    }
    next(error);
  }
};

/**
 * Factory de middleware para validar roles específicos.
 * Uso: verificarRol('ADMIN', 'DOCENTE')
 * @param {...string} roles - Roles permitidos para acceder a la ruta
 */
const verificarRol = (...roles) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ error: 'No autenticado.' });
    }

    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        error: `Acceso prohibido. Se requiere uno de los siguientes roles: ${roles.join(', ')}.`,
      });
    }

    next();
  };
};

module.exports = { verificarToken, verificarRol };
