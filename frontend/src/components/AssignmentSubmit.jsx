// =============================================
// Componente de Entrega de Tarea - IRCA LMS
//
// Reglas visibles al usuario:
//   - Máximo 10 MB
//   - Solo .pdf, .docx, .jpg, .png
//   - Una sola entrega por tarea
// =============================================

'use client';

import { useState, useRef } from 'react';
import { entregasAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  PaperClipIcon,
  CloudArrowUpIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

const FORMATOS_PERMITIDOS = ['application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg', 'image/png'];
const EXTENSIONES_LEGIBLES = '.pdf, .docx, .jpg, .png';
const TAMANIO_MAXIMO = 10 * 1024 * 1024; // 10 MB

export default function AssignmentSubmit({ tarea, onEntregaExitosa }) {
  const [archivo, setArchivo] = useState(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const inputRef = useRef(null);

  // Validar archivo seleccionado ANTES de enviarlo al servidor
  const manejarSeleccion = (e) => {
    const file = e.target.files[0];
    setError('');
    setArchivo(null);

    if (!file) return;

    // Validar formato
    if (!FORMATOS_PERMITIDOS.includes(file.type)) {
      setError(`Formato no permitido. Solo se aceptan: ${EXTENSIONES_LEGIBLES}`);
      return;
    }

    // Validar tamaño (10 MB)
    if (file.size > TAMANIO_MAXIMO) {
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      setError(
        `El archivo pesa ${mb} MB y excede el límite de 10 MB. Por favor comprime el archivo.`
      );
      return;
    }

    setArchivo(file);
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    if (!archivo) {
      setError('Debes seleccionar un archivo para entregar.');
      return;
    }

    setEnviando(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('archivo', archivo);

      await entregasAPI.entregar(tarea.id, formData);
      toast.success('¡Tarea entregada exitosamente!');

      // Notificar al componente padre
      if (onEntregaExitosa) onEntregaExitosa();
      setArchivo(null);
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al entregar la tarea. Intenta de nuevo.';
      setError(msg);
      toast.error(msg);
    } finally {
      setEnviando(false);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="card">
      <h3 className="font-semibold text-gray-800 mb-1">{tarea.titulo}</h3>
      <p className="text-sm text-gray-600 mb-4">{tarea.descripcion}</p>

      {/* Reglas de entrega */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4 text-xs text-blue-700 space-y-1">
        <p>• Formatos aceptados: <strong>{EXTENSIONES_LEGIBLES}</strong></p>
        <p>• Tamaño máximo: <strong>10 MB por archivo</strong></p>
        <p>• Solo se permite <strong>una entrega</strong> por tarea</p>
      </div>

      <form onSubmit={manejarEnvio} className="space-y-4">

        {/* Área de selección de archivo */}
        <div
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
                      transition-colors ${
                        archivo
                          ? 'border-green-400 bg-green-50'
                          : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                      }`}
        >
          {archivo ? (
            <div className="flex items-center justify-center gap-3">
              <CheckCircleIcon className="w-8 h-8 text-green-600" />
              <div className="text-left">
                <p className="font-medium text-green-800 text-sm">{archivo.name}</p>
                <p className="text-xs text-green-600">{formatBytes(archivo.size)}</p>
              </div>
            </div>
          ) : (
            <>
              <CloudArrowUpIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                Haz clic para seleccionar tu archivo
              </p>
              <p className="text-xs text-gray-400 mt-1">{EXTENSIONES_LEGIBLES} · Máx. 10 MB</p>
            </>
          )}
        </div>

        {/* Input oculto */}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.jpg,.jpeg,.png"
          onChange={manejarSeleccion}
          className="hidden"
        />

        {/* Mensaje de error */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200
                          text-red-700 rounded-lg px-4 py-3 text-sm">
            <XCircleIcon className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-3">
          {archivo && (
            <button
              type="button"
              onClick={() => { setArchivo(null); setError(''); }}
              className="btn-secondary flex-1"
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={!archivo || enviando}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <PaperClipIcon className="w-4 h-4" />
            {enviando ? 'Subiendo...' : 'Entregar Tarea'}
          </button>
        </div>
      </form>
    </div>
  );
}
