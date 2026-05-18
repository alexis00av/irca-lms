'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { cursosAPI, entregasAPI } from '@/lib/api';
import {
  BookOpenIcon,
  ClipboardDocumentListIcon,
  AcademicCapIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  FireIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

function BadgeEstado({ estado }) {
  const map = {
    PENDIENTE: 'badge-pendiente',
    ENTREGADA: 'badge-entregada',
    CALIFICADA: 'badge-calificada',
    VENCIDA:   'badge-vencida',
  };
  const labels = {
    PENDIENTE: 'Pendiente',
    ENTREGADA: 'Entregada',
    CALIFICADA: 'Calificada',
    VENCIDA:   'Vencida',
  };
  return <span className={map[estado] || 'badge-pendiente'}>{labels[estado]}</span>;
}

function StatCard({ icono: Icon, titulo, valor, color, sub, href }) {
  const inner = (
    <div className={`card flex items-center gap-4 transition-all ${href ? 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer' : ''}`}>
      <div className={`p-3 rounded-2xl ${color} shrink-0`}>
        <Icon className="w-6 h-6 text-white"/>
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{titulo}</p>
        <p className="text-2xl font-bold text-gray-800 leading-none mt-0.5">{valor}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      {href && <ChevronRightIcon className="w-4 h-4 text-gray-300 ml-auto"/>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function ProgresoNota({ nota, maximo = 10 }) {
  const pct = nota != null ? Math.round((nota / maximo) * 100) : 0;
  const color = pct >= 70 ? 'from-green-500 to-emerald-400' : pct >= 50 ? 'from-amber-500 to-yellow-400' : 'from-red-600 to-red-400';
  return (
    <div className="flex items-center gap-2">
      <div className="progress-bar flex-1">
        <div className={`progress-fill bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }}/>
      </div>
      <span className="text-xs font-bold text-gray-600 w-8 text-right">{pct}%</span>
    </div>
  );
}

export default function StudentDashboard() {
  const { usuario } = useAuth();
  const [cursos, setCursos] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [resumenNotas, setResumenNotas] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      cursosAPI.listar(),
      entregasAPI.misTareas(),
      entregasAPI.misNotas(),
    ]).then(([resCursos, resTareas, resNotas]) => {
      setCursos(resCursos.data.cursos);
      setTareas(resTareas.data.tareas);
      setResumenNotas(resNotas.data.resumen);
    }).catch(console.error).finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
        {[1,2,3,4].map(i => <div key={i} className="card h-24 bg-gray-100"/>)}
      </div>
    );
  }

  const tareasPendientes = tareas.filter(t => t.estado === 'PENDIENTE').length;
  const tareasVencidas   = tareas.filter(t => t.estado === 'VENCIDA').length;
  const promedio = resumenNotas?.promedioGeneral;
  const promPct  = promedio != null ? Math.round((promedio / 10) * 100) : null;

  return (
    <div className="space-y-8">

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icono={BookOpenIcon}             titulo="Mis Cursos"   valor={cursos.length}    color="bg-red-700"    href="/dashboard/cursos"/>
        <StatCard icono={ClipboardDocumentListIcon} titulo="Pendientes"  valor={tareasPendientes} color="bg-amber-500"  href="/dashboard/tareas"/>
        <StatCard icono={ExclamationCircleIcon}    titulo="Vencidas"     valor={tareasVencidas}   color="bg-orange-500" href="/dashboard/tareas"/>
        <StatCard
          icono={AcademicCapIcon}
          titulo="Promedio General"
          valor={promedio != null ? `${promedio}/10` : 'N/A'}
          sub={promPct != null ? `${promPct}% de rendimiento` : 'Sin calificaciones aún'}
          color="bg-green-600"
          href="/dashboard/perfil"
        />
      </div>

      {/* Barra de promedio visual */}
      {promedio != null && (
        <div className="card !py-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <FireIcon className="w-4 h-4 text-red-600"/>
              <span className="text-sm font-semibold text-gray-700">Tu rendimiento académico</span>
            </div>
            <span className="text-sm font-bold text-red-700">{promPct}%</span>
          </div>
          <ProgresoNota nota={promedio} maximo={10}/>
        </div>
      )}

      {/* Mis Cursos */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Mis Cursos</h2>
          <Link href="/dashboard/cursos" className="text-red-700 text-sm font-medium hover:underline flex items-center gap-0.5">
            Ver todos <ChevronRightIcon className="w-4 h-4"/>
          </Link>
        </div>

        {cursos.length === 0 ? (
          <div className="card text-center text-gray-400 py-12">
            <BookOpenIcon className="w-12 h-12 mx-auto mb-3 opacity-30"/>
            <p>Aún no estás inscrito en ningún curso.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cursos.map((curso) => (
              <Link key={curso.id} href={`/dashboard/cursos/${curso.id}`}
                className="card hover:shadow-lg transition-all group overflow-hidden !p-0">
                <div className="w-full h-28 bg-gradient-to-br from-red-800 to-red-600 flex items-center justify-center relative">
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djZoLTZ2LTZoNnptMCAwdi02aDZ2NmgtdnptLTYgMHY2aC02di02aDZ6bTAgMHYtNmgtNnY2aDZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50"/>
                  <BookOpenIcon className="w-10 h-10 text-white opacity-80 relative z-10 group-hover:scale-110 transition-transform"/>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 group-hover:text-red-700 transition-colors text-sm leading-snug">
                    {curso.nombre}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Docente: {curso.docente.nombre} {curso.docente.apellido}
                  </p>
                  {curso._count && (
                    <div className="flex gap-3 mt-2 text-xs text-gray-400">
                      <span>{curso._count.clases} clases</span>
                      <span>·</span>
                      <span>{curso._count.tareas} tareas</span>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Tareas recientes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Tareas Recientes</h2>
          <Link href="/dashboard/tareas" className="text-red-700 text-sm font-medium hover:underline flex items-center gap-0.5">
            Ver todas <ChevronRightIcon className="w-4 h-4"/>
          </Link>
        </div>

        <div className="card overflow-hidden !p-0">
          {tareas.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <CheckCircleIcon className="w-12 h-12 mx-auto mb-3 opacity-30"/>
              <p>No hay tareas registradas.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {tareas.slice(0, 5).map((tarea) => (
                <div key={tarea.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">{tarea.titulo}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {tarea.curso.nombre} · Límite:{' '}
                      {format(new Date(tarea.fechaLimite), "d 'de' MMMM", { locale: es })}
                    </p>
                    {tarea.entrega?.nota != null && (
                      <div className="mt-1.5">
                        <ProgresoNota nota={tarea.entrega.nota} maximo={tarea.puntajeMaximo || 10}/>
                      </div>
                    )}
                  </div>
                  <div className="ml-4 flex items-center gap-3 shrink-0">
                    {tarea.entrega?.nota != null && (
                      <span className="text-sm font-bold text-green-700">
                        {tarea.entrega.nota}/{tarea.puntajeMaximo || 10}
                      </span>
                    )}
                    <BadgeEstado estado={tarea.estado}/>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
