// =============================================
// Página de Clase en Vivo - IRCA LMS
// Ruta: /live/[claseId]
// =============================================

'use client';

import { useRouter } from 'next/navigation';
import LiveClassRoom from '@/components/LiveClassRoom';

export default function PaginaClaseEnVivo({ params }) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <LiveClassRoom
        claseId={params.claseId}
        onSalir={() => router.back()}
      />
    </div>
  );
}
