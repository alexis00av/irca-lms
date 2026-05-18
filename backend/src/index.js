// =============================================
// IRCA LMS - Servidor Principal (Entry Point)
// =============================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { PrismaClient } = require('@prisma/client');

// Inicializar Prisma (singleton)
const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 4000;

// =============================================
// MIDDLEWARES GLOBALES
// =============================================

// Helmet: cabeceras de seguridad HTTP
app.use(helmet());

// CORS: permite peticiones desde el frontend (local y producción)
const allowedOrigins = [
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Permitir requests sin origin (mobile apps, curl, etc.)
      if (!origin) return callback(null, true);
      // Permitir cualquier subdominio de vercel.app y origins configurados
      if (
        allowedOrigins.includes(origin) ||
        /\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }
      callback(new Error('CORS no permitido para este origin'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parseo de JSON en el body
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Rate Limiting: protege contra ataques de fuerza bruta
const limiterGeneral = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200,
  message: { error: 'Demasiadas peticiones. Intenta de nuevo en 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const limiterAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // Máximo 10 intentos de login cada 15 minutos
  message: { error: 'Demasiados intentos de acceso. Intenta de nuevo en 15 minutos.' },
});

app.use('/api', limiterGeneral);
app.use('/api/auth/login', limiterAuth);

// =============================================
// RUTAS
// =============================================
const routes = require('./routes');
app.use('/api', routes);

// Ruta de salud del servidor
app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'IRCA LMS', timestamp: new Date().toISOString() });
});

// =============================================
// MANEJO GLOBAL DE ERRORES
// =============================================
app.use((err, req, res, next) => {
  console.error('❌ Error no manejado:', err);

  // Error de Multer (subida de archivos)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'El archivo excede el tamaño máximo permitido de 10 MB.',
    });
  }

  // Error de validación de Zod
  if (err.name === 'ZodError') {
    return res.status(422).json({
      error: 'Datos inválidos',
      detalles: err.errors,
    });
  }

  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor.',
  });
});

// =============================================
// INICIO DEL SERVIDOR
// =============================================
async function iniciarServidor() {
  try {
    // Verificar conexión a la base de datos
    await prisma.$connect();
    console.log('✅ Conexión a PostgreSQL establecida.');

    app.listen(PORT, () => {
      console.log(`🚀 IRCA LMS Backend corriendo en http://localhost:${PORT}`);
      console.log(`📋 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

iniciarServidor();

// Exportar prisma para usarlo en controladores
module.exports = { prisma };
