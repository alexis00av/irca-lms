// =============================================
// Controlador de Clases en Vivo - IRCA LMS
// Integración con Jitsi Meet (gratuito y open-source)
// =============================================

const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

// =============================================
// OBTENER DATOS PARA UNIRSE A CLASE EN VIVO
// GET /api/live/:claseId
// =============================================
const obtenerSalaEnVivo = async (req, res, next) => {
  try {
    const clase = await prisma.clase.findUnique({
      where: { id: req.params.claseId },
      include: {
        curso: {
          select: {
            nombre: true,
            docenteId: true,
            inscripciones: {
              where: { activo: true },
              select: { estudianteId: true },
            },
          },
        },
      },
    });

    if (!clase || !clase.activo) {
      return res.status(404).json({ error: 'Clase no encontrada.' });
    }

    // Verificar que el usuario tiene acceso a esta clase
    const usuario = req.usuario;
    const esDocente = clase.curso.docenteId === usuario.id;
    const esEstudianteInscrito = clase.curso.inscripciones.some(
      (i) => i.estudianteId === usuario.id
    );
    const esAdmin = usuario.rol === 'ADMIN';

    if (!esDocente && !esEstudianteInscrito && !esAdmin) {
      return res.status(403).json({
        error: 'No tienes acceso a esta clase. Debes estar inscrito en el curso.',
      });
    }

    // Generar ID de sala único si no tiene enlace vivo
    // El roomId se basa en el ID de la clase para que sea consistente
    const roomId = `IRCA-${clase.cursoId}-${clase.id}`.replace(/[^a-zA-Z0-9-]/g, '-');

    res.json({
      clase: {
        id: clase.id,
        titulo: clase.titulo,
        descripcion: clase.descripcion,
        fechaInicio: clase.fechaInicio,
        duracion: clase.duracion,
        enlaceGrabado: clase.enlaceGrabado,
      },
      sala: {
        // ID de la sala de Jitsi (se usará en el frontend)
        roomId,
        // Dominio de Jitsi (configurable - puede ser tu propio servidor)
        dominio: process.env.JITSI_DOMAIN || 'meet.jit.si',
        // Nombre para mostrar en la videollamada
        displayName: `${usuario.nombre} ${usuario.apellido}`,
        // Si es docente o admin, tiene rol de moderador
        esModerador: esDocente || esAdmin,
      },
    });
  } catch (error) {
    next(error);
  }
};

// =============================================
// GUARDAR MENSAJE DE CHAT EN TIEMPO REAL
// POST /api/live/:claseId/chat
// (Alternativa simple si no se usa WebSocket)
// =============================================
const guardarMensajeChat = async (req, res, next) => {
  try {
    const { mensaje } = req.body;
    const clase = await prisma.clase.findUnique({ where: { id: req.params.claseId } });

    if (!clase) {
      return res.status(404).json({ error: 'Clase no encontrada.' });
    }

    if (!mensaje || mensaje.trim().length === 0) {
      return res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
    }

    const mensajeGuardado = await prisma.mensajeChat.create({
      data: {
        usuarioId: req.usuario.id,
        salaId: req.params.claseId,
        mensaje: mensaje.trim(),
      },
      include: {
        usuario: { select: { nombre: true, apellido: true, rol: true } },
      },
    });

    res.status(201).json({ mensaje: mensajeGuardado });
  } catch (error) {
    next(error);
  }
};

// =============================================
// OBTENER HISTORIAL DE CHAT DE UNA CLASE
// GET /api/live/:claseId/chat
// =============================================
const obtenerHistorialChat = async (req, res, next) => {
  try {
    const mensajes = await prisma.mensajeChat.findMany({
      where: { salaId: req.params.claseId },
      include: {
        usuario: { select: { nombre: true, apellido: true, rol: true } },
      },
      orderBy: { createdAt: 'asc' },
      take: 100, // Últimos 100 mensajes
    });

    res.json({ mensajes });
  } catch (error) {
    next(error);
  }
};

module.exports = { obtenerSalaEnVivo, guardarMensajeChat, obtenerHistorialChat };
