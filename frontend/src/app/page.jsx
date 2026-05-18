'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function PaginaLogin() {
  const { iniciarSesion } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const manejarCambio = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setErrorMsg('');
    try {
      const usuario = await iniciarSesion(form.email, form.password);
      toast.success(`¡Bienvenido/a, ${usuario.nombre}!`);
      router.push('/dashboard');
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Error al iniciar sesión. Intenta de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Panel izquierdo — Identidad IRCA */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-red-900 via-red-800 to-red-700 p-12 relative overflow-hidden">
        {/* Círculos decorativos */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5"/>
        <div className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full bg-white/5"/>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/5"/>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="bg-white text-red-800 font-black text-lg w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
              IR
            </div>
            <div>
              <p className="text-white font-extrabold text-2xl leading-none">IRCA</p>
              <p className="text-red-200 text-xs">El Salvador</p>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight mb-4">
            Aprende.<br/>Crece.<br/>Transforma.
          </h2>
          <p className="text-red-200 text-lg leading-relaxed max-w-sm">
            Plataforma educativa de IRCA — accede a tus cursos, clases en vivo y calificaciones en un solo lugar.
          </p>
        </div>

        <div className="relative z-10 flex gap-8 text-center">
          {[['100%', 'En línea'], ['Gratis', 'Para ti'], ['Live', 'Clases vivas']].map(([val, lab]) => (
            <div key={lab}>
              <p className="text-white text-2xl font-bold">{val}</p>
              <p className="text-red-200 text-sm">{lab}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Panel derecho — Formulario */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md">
          {/* Logo móvil */}
          <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
            <div className="bg-red-700 text-white font-black text-base w-10 h-10 rounded-xl flex items-center justify-center">
              IR
            </div>
            <span className="text-red-800 font-extrabold text-xl">IRCA LMS</span>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Iniciar Sesión</h1>
            <p className="text-gray-400 text-sm mb-7">Ingresa tus credenciales para continuar</p>

            {errorMsg && (
              <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl text-sm mb-5 flex items-start gap-2">
                <span className="mt-0.5">⚠️</span>
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={manejarSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Correo Electrónico
                </label>
                <input id="email" name="email" type="email" required autoComplete="email"
                  value={form.email} onChange={manejarCambio}
                  className="form-input" placeholder="correo@irca.edu.sv"/>
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Contraseña
                </label>
                <input id="password" name="password" type="password" required autoComplete="current-password"
                  value={form.password} onChange={manejarCambio}
                  className="form-input" placeholder="••••••••"/>
              </div>

              <button type="submit" disabled={cargando}
                className="w-full btn-primary py-3 text-base mt-2">
                {cargando ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                    Ingresando...
                  </span>
                ) : 'Ingresar'}
              </button>
            </form>

            <p className="text-center text-xs text-gray-300 mt-8">
              IRCA El Salvador &copy; {new Date().getFullYear()} · Todos los derechos reservados
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
