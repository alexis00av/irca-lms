// =============================================
// Página de Tareas del Estudiante - IRCA LMS
// Muestra: tareas pendientes, entregadas y calificaciones
// =============================================

'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import GradeBook from '@/components/GradeBook';
import AssignmentSubmit from '@/components/AssignmentSubmit';
import { entregasAPI } from '@/lib/api';
import { ClipboardDocumentListIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { useEffect } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const TABS = [
  { id: 'tareas', label: 'Mis Tareas', icon: ClipboardDocumentListIcon },
  { id: 'notas', label: 'Mis Calificaciones', icon: AcademicCapIcon },
];

function BadgeEstado({ estado }) {
  const mapa = {
    PENDIENTE: 'badge-pendiente',
    ENTREGADA: 'badge-entregada',
    CALIFICADA: 'badge-calificada',
    VENCIDA: 'badge-vencida',
  };
  return <span className={mapa[estado]}>{estado}</span>;
}

export default function PaginaTareas() {
  const { esEstudiante } = useAuth();
  const [tabActiva, setTabActiva] = useState('tareas');
  const [tareas, setTareas] = useState([]);
  const [tareaSeleccionada, setTareaSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargarTareas = () => {
    setCargando(true);
    entregasAPI.misTareas()
      .then(({ data }) => setTareas(data.tareas))
      .catch(console.error)
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    if (esEstudiante) cargarTareas();
  }, [esEstudiante]);

  if (!esEstudiante) {
    return (
      <div className="card text-center py-16 text-gray-400">
        <p>Esta sección es solo para estudiantes.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tareas y Calificaciones</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTabActiva(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                        transition-colors ${
                          tabActiva === id
                            ? 'bg-white text-blue-800 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                        }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Panel: Mis Tareas */}
      {tabActiva === 'tareas' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Lista de tareas */}
          <div className="space-y-3">
            {cargando ? (
              [1,2,3].map(i => <div key={i} className="card h-20 animate-pulse bg-gray-100"/>)
            ) : tareas.length === 0 ? (
              <div className="card text-center text-gray-400 py-10">Sin tareas registradas.</div>
            ) : (
              tareas.map((tarea) => (
                <div
                  key={tarea.id}
                  onClick={() => tarea.estado === 'PENDIENTE' && setTareaSeleccionada(tarea)}
                  className={`card transition-shadow ${
                    tarea.estado === 'PENDIENTE'
                      ? 'cursor-pointer hover:shadow-md hover:border-blue-200 border border-transparent'
                      : 'opacity-80'
                  } ${tareaSeleccionada?.id === tarea.id ? 'border-blue-400 border' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800">{tarea.titulo}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{tarea.curso.nombre}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Límite: {format(new Date(tarea.fechaLimite), "d MMM yyyy 'a las' HH:mm", { locale: es })}
                      </p>
                    </div>
                    <div className="ml-3 flex flex-col items-end gap-1">
                      <BadgeEstado estado={tarea.estado} />
                      {tarea.entrega?.nota != null && (
                        <span className="text-sm font-bold text-green-700">
                          {tarea.entrega.nota}/10
                        </span>
                      )}
                    </div>
                  </div>
                  {tarea.estado === 'PENDIENTE' && (
                    <p className="text-xs text-blue-600 mt-2">Haz clic para entregar →</p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Panel de entrega */}
          <div>
            {tareaSeleccionada ? (
              <AssignmentSubmit
                tarea={tareaSeleccionada}
                onEntregaExitosa={() => {
                  setTareaSeleccionada(null);
                  cargarTareas();
                }}
              />
            ) : (
              <div className="card text-center text-gray-400 py-16 border-2 border-dashed">
                <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-3 opacity-40"/>
                <p>Selecciona una tarea pendiente para entregarla.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Panel: Calificaciones */}
      {tabActiva === 'notas' && <GradeBook />}
    </div>
  );
}
