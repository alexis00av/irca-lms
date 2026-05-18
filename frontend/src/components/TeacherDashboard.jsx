'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cursosAPI } from '@/lib/api';
import {
  BookOpenIcon,
  UserGroupIcon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  ChevronRightIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';

function StatCard({ icono: Icon, titulo, valor, color }) {
  return (
    <div className="card flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-2xl ${color} shrink-0`}>
        <Icon className="w-6 h-6 text-white"/>
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{titulo}</p>
        <p className="text-2xl font-bold text-gray-800 leading-none mt-0.5">{valor}</p>
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cursosAPI.listar()
      .then(({ data }) => setCursos(data.cursos))
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return (
      <div className="grid grid-cols-3 gap-4 animate-pulse">
        {[1,2,3].map(i => <div key={i} className="card h-28 bg-gray-100"/>)}
      </div>
    );
  }

  const totalEstudiantes = cursos.reduce((s, c) => s + (c._count?.inscripciones || 0), 0);
  const totalTareas      = cursos.reduce((s, c) => s + (c._count?.tareas || 0), 0);

  return (
    <div className="space-y-8">

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icono={BookOpenIcon}             titulo="Mis Cursos"        valor={cursos.length}    color="bg-red-700"/>
        <StatCard icono={UserGroupIcon}            titulo="Total Estudiantes" valor={totalEstudiantes} color="bg-green-600"/>
        <StatCard icono={ClipboardDocumentListIcon} titulo="Total Tareas"     valor={totalTareas}      color="bg-purple-600"/>
      </div>

      {/* Lista de cursos */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Mis Cursos</h2>
          <div className="flex items-center gap-3">
            <Link href="/dashboard/cursos" className="text-red-700 text-sm font-medium hover:underline flex items-center gap-0.5">
              Ver todos <ChevronRightIcon className="w-4 h-4"/>
            </Link>
            <Link href="/dashboard/cursos/nuevo"
              className="btn-primary flex items-center gap-1.5 text-sm !py-1.5">
              <PlusCircleIcon className="w-4 h-4"/> Nuevo Curso
            </Link>
          </div>
        </div>

        {cursos.length === 0 ? (
          <div className="card text-center py-16 text-gray-400">
            <BookOpenIcon className="w-16 h-16 mx-auto mb-4 opacity-20"/>
            <p className="text-lg font-medium">Aún no tienes cursos</p>
            <p className="text-sm mt-1">Crea tu primer curso para empezar a enseñar.</p>
            <Link href="/dashboard/cursos/nuevo" className="btn-primary inline-flex items-center gap-2 mt-4 text-sm">
              <PlusCircleIcon className="w-4 h-4"/> Crear Curso
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cursos.map((curso) => (
              <Link key={curso.id} href={`/dashboard/cursos/${curso.id}`}
                className="card hover:shadow-lg transition-all group overflow-hidden !p-0">
                <div className="w-full h-28 bg-gradient-to-br from-red-800 to-red-600 flex items-center justify-center relative">
                  <div className="absolute inset-0 bg-black/10"/>
                  <BookOpenIcon className="w-10 h-10 text-white opacity-80 relative z-10 group-hover:scale-110 transition-transform"/>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 group-hover:text-red-700 transition-colors text-sm leading-snug">
                    {curso.nombre}
                  </h3>
                  <div className="flex gap-3 mt-2 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <UserGroupIcon className="w-3 h-3"/>
                      {curso._count?.inscripciones || 0} alumnos
                    </span>
                    <span>·</span>
                    <span>{curso._count?.clases || 0} clases</span>
                    <span>·</span>
                    <span>{curso._count?.tareas || 0} tareas</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
