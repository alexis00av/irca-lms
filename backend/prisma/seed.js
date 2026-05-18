// =============================================
// Seed: Datos iniciales para el sistema IRCA LMS
// Ejecutar: npm run db:seed
// =============================================

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Crear usuario Administrador
  const adminPassword = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@irca.edu.sv' },
    update: {},
    create: {
      nombre: 'Admin',
      apellido: 'IRCA',
      email: 'admin@irca.edu.sv',
      password: adminPassword,
      rol: 'ADMIN',
    },
  });

  // Crear usuario Docente de prueba
  const docentePassword = await bcrypt.hash('Docente123!', 12);
  const docente = await prisma.usuario.upsert({
    where: { email: 'docente@irca.edu.sv' },
    update: {},
    create: {
      nombre: 'María',
      apellido: 'González',
      email: 'docente@irca.edu.sv',
      password: docentePassword,
      rol: 'DOCENTE',
    },
  });

  // Crear usuario Estudiante de prueba
  const estudiantePassword = await bcrypt.hash('Estudiante123!', 12);
  const estudiante = await prisma.usuario.upsert({
    where: { email: 'estudiante@irca.edu.sv' },
    update: {},
    create: {
      nombre: 'Carlos',
      apellido: 'Martínez',
      email: 'estudiante@irca.edu.sv',
      password: estudiantePassword,
      rol: 'ESTUDIANTE',
    },
  });

  // Crear curso de prueba
  const curso = await prisma.curso.upsert({
    where: { id: 'curso-demo-001' },
    update: {},
    create: {
      id: 'curso-demo-001',
      nombre: 'Introducción a la Programación Web',
      descripcion: 'Aprende los fundamentos de HTML, CSS y JavaScript desde cero.',
      docenteId: docente.id,
    },
  });

  // Inscribir al estudiante en el curso
  await prisma.inscripcion.upsert({
    where: {
      estudianteId_cursoId: {
        estudianteId: estudiante.id,
        cursoId: curso.id,
      },
    },
    update: {},
    create: {
      estudianteId: estudiante.id,
      cursoId: curso.id,
    },
  });

  // Crear una clase de prueba
  await prisma.clase.create({
    data: {
      titulo: 'Clase 1: Introducción a HTML',
      descripcion: 'Estructura básica de una página web, etiquetas HTML principales.',
      cursoId: curso.id,
      enlaceVivo: 'https://meet.jit.si/IRCA-WebDev-Clase1',
      enlaceGrabado: 'https://www.youtube.com/watch?v=ejemplo',
      fechaInicio: new Date(Date.now() + 86400000), // Mañana
      duracion: 90,
    },
  });

  // Crear una tarea de prueba
  await prisma.tarea.create({
    data: {
      titulo: 'Tarea 1: Mi primera página web',
      descripcion:
        'Crea una página web personal con tu información. Debe incluir: foto de perfil, nombre, intereses y una sección de contacto. Sube el archivo en formato PDF con capturas de pantalla.',
      cursoId: curso.id,
      fechaLimite: new Date(Date.now() + 7 * 86400000), // En 7 días
      puntajeMaximo: 10,
    },
  });

  console.log('✅ Seed completado exitosamente!');
  console.log('');
  console.log('📋 Credenciales de prueba:');
  console.log('   Admin:      admin@irca.edu.sv     / Admin123!');
  console.log('   Docente:    docente@irca.edu.sv   / Docente123!');
  console.log('   Estudiante: estudiante@irca.edu.sv / Estudiante123!');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
