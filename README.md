# IRCA LMS - Sistema de Aprendizaje en Línea

**Institución:** IRCA El Salvador  
**Stack:** Node.js + Express + Prisma + PostgreSQL (Backend) · Next.js 14 + TailwindCSS (Frontend)  
**Video en vivo:** Jitsi Meet (open-source, gratuito)  
**Almacenamiento:** Supabase Storage

---

## Estructura del Proyecto

```
irca-lms/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       ← Esquema completo de la BD
│   │   └── seed.js             ← Datos iniciales de prueba
│   └── src/
│       ├── controllers/        ← Lógica de negocio
│       ├── middleware/
│       │   ├── auth.js         ← Verificación JWT y roles
│       │   └── upload.js       ← Subida de archivos (10MB, .pdf/.docx/.jpg/.png)
│       ├── routes/             ← Endpoints de la API
│       └── index.js            ← Servidor Express
└── frontend/
    └── src/
        ├── app/                ← Páginas Next.js (App Router)
        │   ├── page.jsx        ← Login
        │   ├── dashboard/      ← Panel principal
        │   ├── live/[claseId]/ ← Sala de clase en vivo
        │   └── globals.css
        ├── components/
        │   ├── StudentDashboard.jsx  ← Dashboard del estudiante
        │   ├── GradeBook.jsx         ← Libreta de calificaciones
        │   ├── AssignmentSubmit.jsx  ← Entrega de tareas
        │   ├── LiveClassRoom.jsx     ← Videollamada Jitsi + Chat
        │   ├── TeacherDashboard.jsx  ← Dashboard del docente
        │   └── Navbar.jsx
        ├── hooks/useAuth.js    ← Contexto de autenticación
        └── lib/api.js          ← Cliente HTTP (axios)
```

---

## Requisitos Previos

- **Node.js** v18 o superior → https://nodejs.org
- **PostgreSQL** v14 o superior → https://www.postgresql.org/download/
- Cuenta en **Supabase** (gratuita) → https://supabase.com
- **npm** (viene con Node.js)

---

## Paso 1: Configurar la Base de Datos PostgreSQL

```bash
# Abrir psql (o usar pgAdmin)
psql -U postgres

# Crear la base de datos
CREATE DATABASE irca_lms_db;
\q
```

---

## Paso 2: Configurar Supabase Storage

1. Ve a https://supabase.com → Crear proyecto nuevo
2. En el panel, ve a **Storage** → **New Bucket**
3. Nombre del bucket: `irca-tareas`
4. Marca la opción **"Public bucket"** (para que las URLs sean accesibles)
5. Ve a **Settings → API** y copia:
   - `Project URL` → SUPABASE_URL
   - `service_role (secret)` → SUPABASE_SERVICE_KEY

---

## Paso 3: Instalar y Configurar el Backend

```bash
# Entrar a la carpeta del backend
cd irca-lms/backend

# Instalar dependencias
npm install

# Copiar el archivo de variables de entorno
copy .env.example .env
# En Linux/Mac: cp .env.example .env

# Editar el archivo .env con tus credenciales reales:
# - DATABASE_URL con tu PostgreSQL
# - SUPABASE_URL y SUPABASE_SERVICE_KEY de tu proyecto Supabase
# - JWT_SECRET con una clave segreta larga (mínimo 32 caracteres)
```

Edita `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:TU_PASSWORD@localhost:5432/irca_lms_db"
JWT_SECRET="clave_super_secreta_de_al_menos_32_caracteres_aqui"
SUPABASE_URL="https://xxxxxxxxxxxx.supabase.co"
SUPABASE_SERVICE_KEY="eyJhbGciOiJIUzI1NiIsInR5..."
SUPABASE_BUCKET_NAME="irca-tareas"
```

```bash
# Generar el cliente de Prisma
npm run db:generate

# Ejecutar las migraciones (crea las tablas en PostgreSQL)
npm run db:migrate
# Cuando te pregunte el nombre: escribe "inicio" y presiona Enter

# Cargar datos iniciales de prueba
npm run db:seed

# Iniciar el backend en modo desarrollo
npm run dev
```

El backend correrá en: **http://localhost:4000**

---

## Paso 4: Instalar y Configurar el Frontend

```bash
# En otra terminal, entrar a la carpeta del frontend
cd irca-lms/frontend

# Instalar dependencias
npm install

# Copiar el archivo de variables de entorno
copy .env.example .env.local
# En Linux/Mac: cp .env.example .env.local
```

El archivo `.env.local` ya está configurado para apuntar al backend local. No necesitas cambiarlo para desarrollo.

```bash
# Iniciar el frontend en modo desarrollo
npm run dev
```

El frontend correrá en: **http://localhost:3000**

---

## Credenciales de Prueba (generadas por el seed)

| Rol        | Email                        | Contraseña    |
|------------|------------------------------|---------------|
| Admin      | admin@irca.edu.sv            | Admin123!     |
| Docente    | docente@irca.edu.sv          | Docente123!   |
| Estudiante | estudiante@irca.edu.sv       | Estudiante123! |

---

## Endpoints Principales de la API

```
POST   /api/auth/registro          ← Crear cuenta
POST   /api/auth/login             ← Iniciar sesión
GET    /api/auth/perfil            ← Ver perfil (requiere token)

GET    /api/cursos                 ← Listar cursos (filtrados por rol)
GET    /api/cursos/:id             ← Detalle de curso con clases y tareas
POST   /api/cursos                 ← Crear curso (Docente/Admin)
POST   /api/cursos/:id/inscribir   ← Inscribir estudiante
POST   /api/cursos/:id/clases      ← Crear clase

POST   /api/entregas/:tareaId      ← Entregar tarea (archivo adjunto)
GET    /api/entregas/mis-tareas    ← Tareas del estudiante con estados
GET    /api/entregas/mis-notas     ← Libreta de calificaciones
PATCH  /api/entregas/:id/calificar ← Calificar entrega (Docente)

GET    /api/live/:claseId          ← Datos de sala Jitsi
POST   /api/live/:claseId/chat     ← Enviar mensaje de chat
GET    /api/live/:claseId/chat     ← Historial del chat
```

---

## Reglas Estrictas de Entrega de Tareas

El sistema aplica estas validaciones en **dos capas** (frontend + backend):

| Regla                | Valor                          |
|----------------------|--------------------------------|
| Tamaño máximo        | **10 MB** por archivo          |
| Formatos permitidos  | `.pdf`, `.docx`, `.jpg`, `.png` |
| Entregas por tarea   | **Solo 1** (no se puede reemplazar) |
| Fecha límite         | Rechaza entregas fuera de plazo |

---

## Para Producción

```bash
# Backend
npm start

# Frontend
npm run build
npm start
```

**Variables adicionales para producción:**
- Cambiar `FRONTEND_URL` en backend al dominio real
- Usar `NODE_ENV=production`
- Usar `HTTPS` obligatorio
- Considerar Railway / Render para el backend y Vercel para el frontend

---

## Tecnologías Utilizadas

| Capa         | Tecnología          | Por qué                          |
|--------------|---------------------|----------------------------------|
| Backend      | Express.js          | Ligero, amplio ecosistema        |
| ORM          | Prisma              | Type-safe, migraciones sencillas |
| Base de datos| PostgreSQL          | Relacional, robusto, gratuito    |
| Auth         | JWT + bcrypt        | Estándar seguro sin sesiones     |
| Archivos     | Supabase Storage    | Gratuito hasta 1 GB, fácil setup |
| Video        | Jitsi Meet          | 100% gratuito y open-source      |
| Frontend     | Next.js 14          | SSR/CSR, App Router, SEO         |
| Estilos      | Tailwind CSS        | Utilidades, diseño responsivo    |
| Validación   | Zod                 | Type-safe en runtime             |
