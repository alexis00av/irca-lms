// =============================================
// Controlador de Autenticación - IRCA LMS
// Maneja: registro, login, perfil
// =============================================

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { z } = require('zod');

const prisma = new PrismaClient();

// Esquemas de validación con Zod
const esquemaRegistro = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  apellido: z.string().min(2, 'El apellido debe tener al menos 2 caracteres.'),
  email: z.string().email('El correo electrónico no es válido.'),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres.')
    .regex(/[A-Z]/, 'Debe contener al menos una letra mayúscula.')
    .regex(/[0-9]/, 'Debe contener al menos un número.'),
  rol: z.enum(['ADMIN', 'DOCENTE', 'ESTUDIANTE']).optional().default('ESTUDIANTE'),
});

const esquemaLogin = z.object({
  email: z.string().email('Correo electrónico inválido.'),
  password: z.string().min(1, 'La contraseña es requerida.'),
});

// Genera un JWT con la información básica del usuario
const generarToken = (usuario) => {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// =============================================
// REGISTRO DE NUEVO USUARIO
// POST /api/auth/registro
// =============================================
const registro = async (req, res, next) => {
  try {
    const datos = esquemaRegistro.parse(req.body);

    // Verificar si el correo ya está registrado
    const existente = await prisma.usuario.findUnique({
      where: { email: datos.email },
    });

    if (existente) {
      return res.status(409).json({
        error: 'Ya existe una cuenta registrada con ese correo electrónico.',
      });
    }

    // Hashear la contraseña (costo 12 = seguridad adecuada)
    const passwordHash = await bcrypt.hash(datos.password, 12);

    // Crear el usuario en la base de datos
    const nuevoUsuario = await prisma.usuario.create({
      data: {
        nombre: datos.nombre,
        apellido: datos.apellido,
        email: datos.email,
        password: passwordHash,
        rol: datos.rol,
      },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        email: true,
        rol: true,
        createdAt: true,
      },
    });

    const token = generarToken(nuevoUsuario);

    res.status(201).json({
      mensaje: 'Cuenta creada exitosamente.',
      usuario: nuevoUsuario,
      token,
    });
  } catch (error) {
    next(error);
  }
};

// =============================================
// INICIO DE SESIÓN
// POST /api/auth/login
// =============================================
const login = async (req, res, next) => {
  try {
    const datos = esquemaLogin.parse(req.body);

    // Buscar usuario por email
    const usuario = await prisma.usuario.findUnique({
      where: { email: datos.email },
    });

    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
    }

    // Comparar contraseña con el hash almacenado
    const passwordValida = await bcrypt.compare(datos.password, usuario.password);
    if (!passwordValida) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
    }

    const token = generarToken(usuario);

    res.json({
      mensaje: `Bienvenido/a, ${usuario.nombre}!`,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
        avatar: usuario.avatar,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

// =============================================
// OBTENER PERFIL DEL USUARIO AUTENTICADO
// GET /api/auth/perfil
// =============================================
const obtenerPerfil = async (req, res, next) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        email: true,
        rol: true,
        avatar: true,
        createdAt: true,
        // Incluir inscripciones si es estudiante
        inscripciones: {
          where: { activo: true },
          include: {
            curso: {
              select: {
                id: true,
                nombre: true,
                descripcion: true,
                imagen: true,
                docente: {
                  select: { nombre: true, apellido: true },
                },
              },
            },
          },
        },
      },
    });

    res.json({ usuario });
  } catch (error) {
    next(error);
  }
};

// =============================================
// ACTUALIZAR PERFIL DEL USUARIO AUTENTICADO
// PUT /api/auth/perfil
// =============================================
const actualizarPerfil = async (req, res, next) => {
  try {
    const esquema = z.object({
      nombre:      z.string().min(2).optional(),
      apellido:    z.string().min(2).optional(),
      avatar:      z.string().url().nullable().optional(),
      passwordActual: z.string().optional(),
      passwordNueva:  z.string().min(8).optional(),
    });

    const datos = esquema.parse(req.body);

    // Si quiere cambiar contraseña, verificar la actual
    if (datos.passwordNueva) {
      if (!datos.passwordActual) {
        return res.status(400).json({ error: 'Debes proporcionar tu contraseña actual.' });
      }
      const usuario = await prisma.usuario.findUnique({ where: { id: req.usuario.id } });
      const valida = await bcrypt.compare(datos.passwordActual, usuario.password);
      if (!valida) {
        return res.status(401).json({ error: 'La contraseña actual es incorrecta.' });
      }
      datos.password = await bcrypt.hash(datos.passwordNueva, 12);
    }

    const { passwordActual, passwordNueva, ...camposActualizar } = datos;

    const actualizado = await prisma.usuario.update({
      where: { id: req.usuario.id },
      data: camposActualizar,
      select: { id: true, nombre: true, apellido: true, email: true, rol: true, avatar: true },
    });

    res.json({ mensaje: 'Perfil actualizado correctamente.', usuario: actualizado });
  } catch (error) {
    next(error);
  }
};

module.exports = { registro, login, obtenerPerfil, actualizarPerfil };
