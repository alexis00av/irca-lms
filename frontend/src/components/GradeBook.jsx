// =============================================
// Libreta de Calificaciones - IRCA LMS
// Muestra notas y feedback del docente al estudiante
// =============================================

'use client';

import { useState, useEffect } from 'react';
import { entregasAPI } from '@/lib/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  AcademicCapIcon,
  ChatBubbleLeftEllipsisIcon,
  DocumentArrowDownIcon,
} from '@heroicons/react/24/outline';

// Determina el color de la nota según el puntaje
function colorNota(nota, maximo = 10) {
  const porcentaje = (nota / maximo) * 100;
  if (porcentaje >= 80) return 'text-green-700 bg-green-50 border-green-200';
  if (porcentaje >= 60) return 'text-yellow-700 bg-yellow-50 border-yellow-200';
  return 'text-red-700 bg-red-50 border-red-200';
}

export default function GradeBook() {
  const [entregas, setEntregas] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [expandida, setExpandida] = useState(null);

  useEffect(() => {
    entregasAPI
      .misNotas()
      .then(({ data }) => {
        setEntregas(data.entregas);
        setResumen(data.resumen);
      })
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card h-20 bg-gray-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Resumen de Calificaciones */}
      {resumen && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <p className="text-3xl font-bold text-blue-800">{resumen.totalEntregas}</p>
            <p className="text-xs text-gray-500 mt-1">Total Entregas</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-700">{resumen.entregasCalificadas}</p>
            <p className="text-xs text-gray-500 mt-1">Calificadas</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-purple-700">
              {resumen.promedioGeneral != null ? `${resumen.promedioGeneral}` : '—'}
            </p>
            <p className="text-xs text-gray-500 mt-1">Promedio / 10</p>
          </div>
        </div>
      )}

      {/* Tabla de Calificaciones */}
      <div className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <AcademicCapIcon className="w-5 h-5 text-blue-800" />
          <h2 className="font-semibold text-gray-800">Mis Calificaciones</h2>
        </div>

        {entregas.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <AcademicCapIcon className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Aún no tienes entregas calificadas.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {entregas.map((entrega) => (
              <div key={entrega.id}>
                {/* Fila principal */}
                <div
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50
                               cursor-pointer transition-colors"
                  onClick={() => setExpandida(expandida === entrega.id ? null : entrega.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">
                      {entrega.tarea.titulo}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {entrega.tarea.curso.nombre} · Entregado:{' '}
                      {format(new Date(entrega.entregadoEn), "d MMM yyyy", { locale: es })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 ml-4 shrink-0">
                    {entrega.nota != null ? (
                      <div
                        className={`border rounded-lg px-3 py-1 text-sm font-bold
                                    ${colorNota(entrega.nota, entrega.tarea.puntajeMaximo)}`}
                      >
                        {entrega.nota} / {entrega.tarea.puntajeMaximo}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Sin calificar</span>
                    )}
                    <a
                      href={entrega.urlArchivo}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-blue-600 hover:text-blue-800"
                      title="Ver archivo entregado"
                    >
                      <DocumentArrowDownIcon className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                {/* Panel de feedback expandible */}
                {expandida === entrega.id && entrega.feedback && (
                  <div className="px-6 py-4 bg-blue-50 border-t border-blue-100">
                    <div className="flex gap-2">
                      <ChatBubbleLeftEllipsisIcon className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-blue-700 mb-1">
                          Retroalimentación del Docente:
                        </p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {entrega.feedback}
                        </p>
                        {entrega.calificadoEn && (
                          <p className="text-xs text-gray-400 mt-2">
                            Calificado el{' '}
                            {format(new Date(entrega.calificadoEn), "d 'de' MMMM yyyy", {
                              locale: es,
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
