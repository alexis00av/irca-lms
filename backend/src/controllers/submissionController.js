// =============================================
// Controlador de Entregas de Tareas - IRCA LMS
//
// Reglas de Negocio:
//   - Archivo máximo: 10 MB
//   - Formatos: .pdf, .docx, .jpg, .png
//   - Un estudiante solo puede entregar una vez
//   - Solo el docente puede calificar
// =============================================

const { PrismaClient } = require('@prisma/client');
const { z } = require('zod');
const { subirArchivoASupabase, eliminarArchivoDeSupabase } = require('../middleware/upload');

const prisma = new PrismaClient();

// =============================================
// ENTREGAR TAREA (Estudiante)
// POST /api/entregas/:tareaId
// =============================================
const entregarTarea = async (req, res, next) => {
  let rutaArchivoSubido = null;

  try {
    const tareaId = req.params.tareaId;
    const estudianteId = req.usuario.id;

    // Verificar que la tarea existe
    const tarea = await prisma.tarea.findUnique({
      where: { id: tareaId },
      include: { curso: true },
    });

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada.' });
    }

    // Verificar que el estudiante está inscrito en el curso de esta tarea
    const inscripcion = await prisma.inscripcion.findUnique({
      where: {
        estudianteId_cursoId: { estudianteId, cursoId: tarea.cursoId },
      },
    });

    if (!inscripcion || !inscripcion.activo) {
      return res.status(403).json({ error: 'No estás inscrito en el curso de esta tarea.' });
    }

    // Verificar que no haya pasado la fecha límite
    if (new Date() > new Date(tarea.fechaLimite)) {
      return res.status(400).json({
        error: `La fecha límite para esta tarea ya venció el ${new Date(
          tarea.fechaLimite
        ).toLocaleDateString('es-SV')}.`,
      });
    }

    // Verificar que no exista ya una entrega de este estudiante
    const entregaExistente = await prisma.entregaTarea.findUnique({
      where: { estudianteId_tareaId: { estudianteId, tareaId } },
    });

    if (entregaExistente) {
      return res.status(409).json({
        error: 'Ya realizaste una entrega para esta tarea. Solo se permite una entrega por tarea.',
      });
    }

    // Subir el archivo a Supabase Storage
    const { urlPublica, nombreAlmacenado } = await subirArchivoASupabase(
      req.file,
      estudianteId,
      tareaId
    );
    rutaArchivoSubido = nombreAlmacenado;

    // Guardar la entrega en la base de datos
    const entrega = await prisma.entregaTarea.create({
      data: {
        estudianteId,
        tareaId,
        urlArchivo: urlPublica,
        nombreArchivo: req.file.originalname,
        tipoArchivo: req.file.mimetype,
        tamanioArchivo: req.file.size,
      },
      include: {
        tarea: { select: { titulo: true } },
        estudiante: { select: { nombre: true, apellido: true } },
      },
    });

    res.status(201).json({
      mensaje: '¡Tarea entregada exitosamente!',
      entrega,
    });
  } catch (error) {
    // Si hubo error en BD pero ya se subió el archivo → limpiarlo
    if (rutaArchivoSubido) {
      await eliminarArchivoDeSupabase(rutaArchivoSubido).catch(console.error);
    }
    next(error);
  }
};

// =============================================
// LISTAR ENTREGAS DE UNA TAREA (Docente / Admin)
// GET /api/entregas/tarea/:tareaId
// =============================================
const listarEntregasPorTarea = async (req, res, next) => {
  try {
    const entregas = await prisma.entregaTarea.findMany({
      where: { tareaId: req.params.tareaId },
      include: {
        estudiante: {
          select: { id: true, nombre: true, apellido: true, email: true },
        },
      },
      orderBy: { entregadoEn: 'asc' },
    });

    res.json({ entregas, total: entregas.length });
  } catch (error) {
    next(error);
  }
};

// =============================================
// CALIFICAR ENTREGA (Solo Docente / Admin)
// PATCH /api/entregas/:entregaId/calificar
// =============================================
const calificarEntrega = async (req, res, next) => {
  try {
    const esquema = z.object({
      nota: z.number().min(0, 'La nota mínima es 0.').max(10, 'La nota máxima es 10.'),
      feedback: z.string().min(1, 'Debes proporcionar un comentario de retroalimentación.'),
    });

    const { nota, feedback } = esquema.parse(req.body);

    const entrega = await prisma.entregaTarea.update({
      where: { id: req.params.entregaId },
      data: {
        nota,
        feedback,
        calificadoEn: new Date(),
      },
      include: {
        estudiante: { select: { nombre: true, apellido: true, email: true } },
        tarea: { select: { titulo: true, puntajeMaximo: true } },
      },
    });

    res.json({
      mensaje: 'Entrega calificada exitosamente.',
      entrega,
    });
  } catch (error) {
    next(error);
  }
};

// =============================================
// LIBRETA DE CALIFICACIONES DEL ESTUDIANTE
// GET /api/entregas/mis-notas
// =============================================
const misNotas = async (req, res, next) => {
  try {
    const estudianteId = req.usuario.id;

    const entregas = await prisma.entregaTarea.findMany({
      where: { estudianteId },
      include: {
        tarea: {
          select: {
            id: true,
            titulo: true,
            fechaLimite: true,
            puntajeMaximo: true,
            curso: { select: { nombre: true } },
          },
        },
      },
      orderBy: { entregadoEn: 'desc' },
    });

    // Calcular promedio general
    const entregasCalificadas = entregas.filter((e) => e.nota !== null);
    const promedio =
      entregasCalificadas.length > 0
        ? entregasCalificadas.reduce((sum, e) => sum + e.nota, 0) / entregasCalificadas.length
        : null;

    res.json({
      entregas,
      resumen: {
        totalEntregas:    entregas.length,
        totalCalificadas: entregasCalificadas.length,
        promedioGeneral:  promedio ? parseFloat(promedio.toFixed(2)) : null,
        notas: entregasCalificadas.map(e => ({
          nota:  e.nota,
          tarea: { titulo: e.tarea.titulo, puntajeMaximo: e.tarea.puntajeMaximo },
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// =============================================
// VER MIS TAREAS PENDIENTES Y ENTREGADAS
// GET /api/entregas/mis-tareas
// =============================================
const misTareas = async (req, res, next) => {
  try {
    const estudianteId = req.usuario.id;

    // Obtener cursos del estudiante
    const inscripciones = await prisma.inscripcion.findMany({
      where: { estudianteId, activo: true },
      select: { cursoId: true },
    });
    const cursoIds = inscripciones.map((i) => i.cursoId);

    // Obtener todas las tareas de sus cursos
    const tareas = await prisma.tarea.findMany({
      where: { cursoId: { in: cursoIds } },
      include: {
        curso: { select: { nombre: true } },
        entregas: {
          where: { estudianteId },
          select: { id: true, nota: true, feedback: true, entregadoEn: true, urlArchivo: true },
        },
      },
      orderBy: { fechaLimite: 'asc' },
    });

    // Agregar estado de entrega a cada tarea
    const tareasConEstado = tareas.map((tarea) => {
      const entrega = tarea.entregas[0] || null;
      const ahora = new Date();
      let estado;

      if (entrega) {
        estado = entrega.nota !== null ? 'CALIFICADA' : 'ENTREGADA';
      } else if (ahora > new Date(tarea.fechaLimite)) {
        estado = 'VENCIDA';
      } else {
        estado = 'PENDIENTE';
      }

      return {
        ...tarea,
        entregas: undefined, // No enviar array, usar entrega directa
        entrega,
        estado,
      };
    });

    res.json({ tareas: tareasConEstado });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  entregarTarea,
  listarEntregasPorTarea,
  calificarEntrega,
  misNotas,
  misTareas,
};
