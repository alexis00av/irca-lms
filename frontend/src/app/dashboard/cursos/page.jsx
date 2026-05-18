'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cursosAPI } from '@/lib/api';
import { BookOpenIcon, PlusCircleIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';

export default function PaginaCursos() {
  const { esEstudiante } = useAuth();
  const [cursos, setCursos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cursosAPI.listar()
      .then(({ data }) => setCursos(data.cursos))
      .catch(console.error)
      .finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {esEstudiante ? 'Mis Cursos' : 'Cursos'}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {cursos.length} {cursos.length === 1 ? 'curso disponible' : 'cursos disponibles'}
          </p>
        </div>
        {!esEstudiante && (
          <Link href="/dashboard/cursos/nuevo" className="btn-primary flex items-center gap-1.5 text-sm">
            <PlusCircleIcon className="w-4 h-4"/> Nuevo Curso
          </Link>
        )}
      </div>

      {cargando ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="card h-52 bg-gray-100 rounded-2xl"/>)}
        </div>
      ) : cursos.length === 0 ? (
        <div className="card text-center py-20 text-gray-400">
          <BookOpenIcon className="w-16 h-16 mx-auto mb-4 opacity-20"/>
          <p className="text-lg font-medium">No hay cursos disponibles</p>
          {esEstudiante && <p className="text-sm mt-1">Contacta a tu administrador para inscribirte.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cursos.map((curso) => (
            <Link key={curso.id} href={`/dashboard/cursos/${curso.id}`}
              className="card hover:shadow-lg transition-all group overflow-hidden !p-0">
              <div className="w-full h-36 bg-gradient-to-br from-red-800 to-red-600 flex items-center justify-center relative overflow-hidden">
                <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/10"/>
                <div className="absolute -top-4 -left-4 w-16 h-16 rounded-full bg-white/10"/>
                <BookOpenIcon className="w-12 h-12 text-white opacity-80 relative z-10 group-hover:scale-110 transition-transform duration-300"/>
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-gray-800 group-hover:text-red-700 transition-colors leading-snug">
                  {curso.nombre}
                </h3>
                {curso.descripcion && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{curso.descripcion}</p>
                )}
                <div className="flex items-center justify-between mt-3">
                  <p className="text-xs text-gray-400">
                    {curso.docente.nombre} {curso.docente.apellido}
                  </p>
                  {curso._count && (
                    <div className="flex gap-2 text-xs text-gray-400">
                      <span className="flex items-center gap-0.5">
                        <UserGroupIcon className="w-3 h-3"/>
                        {curso._count.inscripciones ?? curso._count.clases}
                      </span>
                      <span>{curso._count.tareas} tareas</span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
