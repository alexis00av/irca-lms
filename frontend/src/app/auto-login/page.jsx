'use client';
// Página temporal de auto-login para desarrollo local.
// Lee ?token= y ?user= de la URL, guarda las cookies y redirige al dashboard.
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import { Suspense } from 'react';

function AutoLoginInner() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get('token');
    const user = params.get('user');
    if (token && user) {
      Cookies.set('irca_token', token, { expires: 7, sameSite: 'strict' });
      Cookies.set('irca_usuario', user, { expires: 7, sameSite: 'strict' });
      // Recarga completa para que AuthProvider lea las cookies desde cero
      window.location.href = '/dashboard';
    } else {
      router.replace('/');
    }
  }, []);

  return (
    <div className="min-h-screen bg-blue-900 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p>Iniciando sesión...</p>
      </div>
    </div>
  );
}

export default function AutoLogin() {
  return (
    <Suspense>
      <AutoLoginInner />
    </Suspense>
  );
}
