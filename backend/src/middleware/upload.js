// =============================================
// Middleware de Subida de Archivos - IRCA LMS
//
// REGLAS ESTRICTAS DE NEGOCIO:
//   - Tamaño máximo: 10 MB por archivo
//   - Formatos permitidos: .pdf, .docx, .jpg, .png
//   - Almacenamiento: Supabase Storage
// =============================================

const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// --- Configuración de Supabase (inicialización diferida) ---
// El cliente se crea solo cuando se necesita para no fallar al iniciar sin credenciales.
let _supabase = null;
const getSupabase = () => {
  if (!_supabase) {
    _supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );
  }
  return _supabase;
};

const BUCKET = process.env.SUPABASE_BUCKET_NAME || 'irca-tareas';

// =============================================
// VALIDACIONES DE ARCHIVOS
// =============================================

// Tamaño máximo: 10 MB en bytes
const TAMANIO_MAXIMO_BYTES = 10 * 1024 * 1024;

// Tipos MIME permitidos y sus extensiones correspondientes
const TIPOS_PERMITIDOS = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

/**
 * Función de filtro de Multer: rechaza archivos con formato no permitido.
 * Esta es la primera línea de defensa (valida el MIME type).
 */
const filtroArchivos = (req, file, cb) => {
  if (TIPOS_PERMITIDOS[file.mimetype]) {
    // Formato permitido → continuar
    cb(null, true);
  } else {
    // Formato NO permitido → rechazar con mensaje claro
    const extensionesPermitidas = Object.values(TIPOS_PERMITIDOS).join(', ');
    cb(
      new Error(
        `Formato de archivo no permitido: "${file.mimetype}". ` +
        `Solo se aceptan archivos con las extensiones: ${extensionesPermitidas}.`
      ),
      false
    );
  }
};

// Configuración de Multer: almacenamiento en memoria (luego se sube a Supabase)
const almacenamiento = multer.memoryStorage();

const upload = multer({
  storage: almacenamiento,
  limits: {
    fileSize: TAMANIO_MAXIMO_BYTES, // 10 MB — rechaza automáticamente si se excede
    files: 1, // Solo 1 archivo por entrega
  },
  fileFilter: filtroArchivos,
});

// =============================================
// FUNCIÓN: Subir archivo a Supabase Storage
// =============================================

/**
 * Sube el archivo (en memoria) a Supabase Storage y retorna la URL pública.
 * @param {Express.Multer.File} archivo - Objeto de archivo de Multer
 * @param {string} estudianteId - ID del estudiante (para organizar carpetas)
 * @param {string} tareaId - ID de la tarea
 * @returns {Promise<{urlPublica: string, nombreAlmacenado: string}>}
 */
const subirArchivoASupabase = async (archivo, estudianteId, tareaId) => {
  // Obtener la extensión original del archivo
  const extension = TIPOS_PERMITIDOS[archivo.mimetype] || path.extname(archivo.originalname);

  // Generar nombre único para evitar colisiones: carpeta/uuid.extension
  const nombreUnico = `${tareaId}/${estudianteId}/${uuidv4()}${extension}`;

  // Subir el buffer al bucket de Supabase
  const { data, error } = await getSupabase().storage
    .from(BUCKET)
    .upload(nombreUnico, archivo.buffer, {
      contentType: archivo.mimetype,
      upsert: false, // No sobreescribir archivos existentes
    });

  if (error) {
    throw new Error(`Error al subir el archivo a Supabase: ${error.message}`);
  }

  // Obtener la URL pública del archivo subido
  const { data: urlData } = getSupabase().storage.from(BUCKET).getPublicUrl(data.path);

  return {
    urlPublica: urlData.publicUrl,
    nombreAlmacenado: data.path,
  };
};

/**
 * Elimina un archivo de Supabase Storage.
 * Útil para limpiar si la transacción de BD falla.
 * @param {string} rutaArchivo - Ruta del archivo en el bucket
 */
const eliminarArchivoDeSupabase = async (rutaArchivo) => {
  await getSupabase().storage.from(BUCKET).remove([rutaArchivo]);
};

// =============================================
// MIDDLEWARE COMPUESTO: upload + validación adicional
// =============================================

/**
 * Middleware para subida de tarea. Aplica todas las reglas de negocio:
 * 1. Multer valida tipo MIME y tamaño (10 MB max)
 * 2. Segunda validación de extensión del nombre original del archivo
 */
const middlewareSubidaTarea = (req, res, next) => {
  const uploadSingle = upload.single('archivo');

  uploadSingle(req, res, (err) => {
    // Manejo de error de Multer (tamaño excedido)
    if (err && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: `El archivo excede el tamaño máximo permitido de 10 MB. Tu archivo pesa ${
          req.headers['content-length']
            ? (parseInt(req.headers['content-length']) / (1024 * 1024)).toFixed(2) + ' MB'
            : 'más de 10 MB'
        }.`,
      });
    }

    // Manejo de error del filtro de tipo de archivo
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    // Verificar que se adjuntó un archivo
    if (!req.file) {
      return res.status(400).json({ error: 'No se adjuntó ningún archivo en el campo "archivo".' });
    }

    // Segunda validación: extensión del nombre original (defensa en profundidad)
    const extensionOriginal = path.extname(req.file.originalname).toLowerCase();
    const extensionesPermitidas = ['.pdf', '.docx', '.jpg', '.jpeg', '.png'];

    if (!extensionesPermitidas.includes(extensionOriginal)) {
      return res.status(400).json({
        error: `La extensión "${extensionOriginal}" no está permitida. ` +
               `Solo se aceptan: .pdf, .docx, .jpg, .png`,
      });
    }

    next();
  });
};

module.exports = {
  middlewareSubidaTarea,
  subirArchivoASupabase,
  eliminarArchivoDeSupabase,
  TAMANIO_MAXIMO_BYTES,
};
