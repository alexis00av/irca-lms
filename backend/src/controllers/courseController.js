const { PrismaClient } = require('@prisma/client');
const { z } = require('zod');

const prisma = new PrismaClient();

const esquemaCurso = z.object({
  nombre:      z.string().min(3),
  descripcion: z.string().optional(),
  // Acepta URL normal o data URL (base64 para portada local)
  imagen: z.string().optional().nullable(),
});

const esquemaTarea = z.object({
  titulo:        z.string().min(3),
  descripcion:   z.string().min(5),
  fechaLimite:   z.string().datetime(),
  puntajeMaximo: z.number().min(1).max(100).default(10),
});

const esquemaClase = z.object({
  titulo:        z.string().min(3),
  descripcion:   z.string().optional(),
  enlaceVivo:    z.string().url().optional().or(z.literal('')),
  enlaceGrabado: z.string().url().optional().or(z.literal('')),
  fechaInicio:   z.string().datetime().optional(),
  duracion:      z.number().int().positive().optional(),
});

// GET /api/cursos
const listarCursos = async (req, res, next) => {
  try {
    let cursos;
    if (req.usuario.rol === 'ESTUDIANTE') {
      cursos = await prisma.curso.findMany({
        where: { inscripciones: { some: { estudianteId: req.usuario.id, activo: true } }, activo: true },
        include: {
          docente: { select: { nombre: true, apellido: true } },
          _count: { select: { clases: true, tareas: true } },
        },
      });
    } else if (req.usuario.rol === 'DOCENTE') {
      cursos = await prisma.curso.findMany({
        where: { docenteId: req.usuario.id, activo: true },
        include: {
          docente: { select: { nombre: true, apellido: true } },
          _count: { select: { clases: true, tareas: true, inscripciones: true } },
        },
      });
    } else {
      cursos = await prisma.curso.findMany({
        include: {
          docente: { select: { nombre: true, apellido: true } },
          _count: { select: { clases: true, tareas: true, inscripciones: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }
    res.json({ cursos });
  } catch (error) { next(error); }
};

// GET /api/cursos/:id
const obtenerCurso = async (req, res, next) => {
  try {
    const curso = await prisma.curso.findUnique({
      where: { id: req.params.id },
      include: {
        docente: { select: { nombre: true, apellido: true, email: true } },
        clases: { orderBy: { fechaInicio: 'asc' } },
        tareas: { orderBy: { fechaLimite: 'asc' } },
        inscripciones: {
          include: { estudiante: { select: { id: true, nombre: true, apellido: true, email: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { inscripciones: true } },
      },
    });
    if (!curso) return res.status(404).json({ error: 'Curso no encontrado.' });
    res.json({ curso });
  } catch (error) { next(error); }
};

// POST /api/cursos
const crearCurso = async (req, res, next) => {
  try {
    const datos = esquemaCurso.parse(req.body);
    const docenteId = req.usuario.rol === 'DOCENTE' ? req.usuario.id : (req.body.docenteId || req.usuario.id);
    const curso = await prisma.curso.create({
      data: { ...datos, docenteId },
      include: { docente: { select: { nombre: true, apellido: true } } },
    });
    res.status(201).json({ mensaje: 'Curso creado exitosamente.', curso });
  } catch (error) { next(error); }
};

// PATCH /api/cursos/:id
const actualizarCurso = async (req, res, next) => {
  try {
    const datos = esquemaCurso.partial().parse(req.body);
    const curso = await prisma.curso.update({
      where: { id: req.params.id },
      data: datos,
    });
    res.json({ mensaje: 'Curso actualizado.', curso });
  } catch (error) { next(error); }
};

// POST /api/cursos/:id/inscribir
const inscribirEstudiante = async (req, res, next) => {
  try {
    const { estudianteId } = req.body;
    const cursoId = req.params.id;
    if (!estudianteId) return res.status(400).json({ error: 'Se requiere el ID del estudiante.' });
    const inscripcion = await prisma.inscripcion.upsert({
      where: { estudianteId_cursoId: { estudianteId, cursoId } },
      update: { activo: true },
      create: { estudianteId, cursoId },
      include: { estudiante: { select: { id: true, nombre: true, apellido: true, email: true } } },
    });
    res.json({ mensaje: 'Estudiante inscrito exitosamente.', inscripcion });
  } catch (error) { next(error); }
};

// DELETE /api/cursos/:id/inscribir/:estudianteId — Desinscribir
const desinscribirEstudiante = async (req, res, next) => {
  try {
    await prisma.inscripcion.updateMany({
      where: { estudianteId: req.params.estudianteId, cursoId: req.params.id },
      data: { activo: false },
    });
    res.json({ mensaje: 'Estudiante removido del curso.' });
  } catch (error) { next(error); }
};

// POST /api/cursos/:id/tareas
const crearTarea = async (req, res, next) => {
  try {
    const datos = esquemaTarea.parse(req.body);
    const tarea = await prisma.tarea.create({
      data: { ...datos, cursoId: req.params.id },
    });
    res.status(201).json({ mensaje: 'Tarea creada exitosamente.', tarea });
  } catch (error) { next(error); }
};

// PATCH /api/cursos/:cursoId/tareas/:tareaId
const actualizarTarea = async (req, res, next) => {
  try {
    const datos = esquemaTarea.partial().parse(req.body);
    const tarea = await prisma.tarea.update({
      where: { id: req.params.tareaId },
      data: datos,
    });
    res.json({ mensaje: 'Tarea actualizada.', tarea });
  } catch (error) { next(error); }
};

// DELETE /api/cursos/:cursoId/tareas/:tareaId
const eliminarTarea = async (req, res, next) => {
  try {
    await prisma.tarea.delete({ where: { id: req.params.tareaId } });
    res.json({ mensaje: 'Tarea eliminada.' });
  } catch (error) { next(error); }
};

// POST /api/cursos/:id/clases
const crearClase = async (req, res, next) => {
  try {
    const raw = { ...req.body };
    if (raw.enlaceVivo === '') delete raw.enlaceVivo;
    if (raw.enlaceGrabado === '') delete raw.enlaceGrabado;
    const datos = esquemaClase.parse(raw);
    const clase = await prisma.clase.create({ data: { ...datos, cursoId: req.params.id } });
    res.status(201).json({ mensaje: 'Clase creada exitosamente.', clase });
  } catch (error) { next(error); }
};

// PATCH /api/cursos/:cursoId/clases/:claseId
const actualizarClase = async (req, res, next) => {
  try {
    const raw = { ...req.body };
    if (raw.enlaceVivo === '') delete raw.enlaceVivo;
    if (raw.enlaceGrabado === '') delete raw.enlaceGrabado;
    const datos = esquemaClase.partial().parse(raw);
    const clase = await prisma.clase.update({ where: { id: req.params.claseId }, data: datos });
    res.json({ mensaje: 'Clase actualizada.', clase });
  } catch (error) { next(error); }
};

// DELETE /api/cursos/:cursoId/clases/:claseId
const eliminarClase = async (req, res, next) => {
  try {
    await prisma.clase.delete({ where: { id: req.params.claseId } });
    res.json({ mensaje: 'Clase eliminada.' });
  } catch (error) { next(error); }
};

// GET /api/cursos/estudiantes — Lista todos los usuarios con rol ESTUDIANTE (para inscribir)
const listarEstudiantes = async (req, res, next) => {
  try {
    const estudiantes = await prisma.usuario.findMany({
      where: { rol: 'ESTUDIANTE', activo: true },
      select: { id: true, nombre: true, apellido: true, email: true, avatar: true },
      orderBy: { nombre: 'asc' },
    });
    res.json({ estudiantes });
  } catch (error) { next(error); }
};

module.exports = {
  listarCursos, obtenerCurso, crearCurso, actualizarCurso,
  inscribirEstudiante, desinscribirEstudiante,
  crearTarea, actualizarTarea, eliminarTarea,
  crearClase, actualizarClase, eliminarClase,
  listarEstudiantes,
};
