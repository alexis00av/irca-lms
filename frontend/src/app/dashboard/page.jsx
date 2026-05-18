// =============================================
// Dashboard Principal - IRCA LMS
// Vista de inicio según el rol del usuario
// =============================================

'use client';

import { useAuth } from '@/hooks/useAuth';
import StudentDashboard from '@/components/StudentDashboard';
import TeacherDashboard from '@/components/TeacherDashboard';

export default function PaginaDashboard() {
  const { usuario, esEstudiante, esDocente, esAdmin } = useAuth();

  if (!usuario) return null;

  return (
    <div>
      {/* Encabezado de bienvenida */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Bienvenido/a, {usuario.nombre} {usuario.apellido}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {new Date().toLocaleDateString('es-SV', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* Renderizar dashboard según el rol */}
      {esEstudiante && <StudentDashboard />}
      {(esDocente || esAdmin) && <TeacherDashboard />}
    </div>
  );
}
