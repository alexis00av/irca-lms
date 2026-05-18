'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import {
  BookOpenIcon,
  ClipboardDocumentListIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  HomeIcon,
  UserCircleIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

const NAV_ITEMS = [
  { href: '/dashboard',        label: 'Inicio',     icon: HomeIcon },
  { href: '/dashboard/cursos', label: 'Mis Cursos',  icon: BookOpenIcon },
  { href: '/dashboard/tareas', label: 'Tareas',      icon: ClipboardDocumentListIcon },
];

function AvatarCircle({ usuario, size = 'md' }) {
  const s = size === 'sm' ? 'w-8 h-8 text-sm' : 'w-10 h-10 text-base';
  if (usuario?.avatar) {
    return <img src={usuario.avatar} alt="avatar" className={`${s} rounded-full object-cover border-2 border-white/30`}/>;
  }
  const iniciales = `${usuario?.nombre?.[0] || ''}${usuario?.apellido?.[0] || ''}`.toUpperCase();
  return (
    <div className={`${s} rounded-full bg-white/20 border border-white/30 flex items-center justify-center font-bold text-white`}>
      {iniciales}
    </div>
  );
}

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [perfilAbierto, setPerfilAbierto] = useState(false);
  const perfilRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (perfilRef.current && !perfilRef.current.contains(e.target)) {
        setPerfilAbierto(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const manejarCerrarSesion = () => {
    cerrarSesion();
    router.push('/');
  };

  if (!usuario) return null;

  const rolColor = {
    ADMIN:      'bg-yellow-400 text-yellow-900',
    DOCENTE:    'bg-white/20 text-white',
    ESTUDIANTE: 'bg-white/20 text-white',
  };

  return (
    <nav className="bg-gradient-to-r from-red-800 to-red-700 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo IRCA */}
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="bg-white text-red-800 font-black text-sm w-9 h-9 rounded-xl flex items-center justify-center shadow-sm">
              IR
            </div>
            <div className="hidden sm:block">
              <span className="text-white font-extrabold text-lg leading-none">IRCA</span>
              <span className="block text-red-200 text-[10px] font-medium leading-none">Sistema de Aprendizaje</span>
            </div>
          </Link>

          {/* Navegación desktop */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const activa = pathname === href;
              return (
                <Link key={href} href={href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    activa
                      ? 'bg-white/20 text-white'
                      : 'text-red-100 hover:text-white hover:bg-white/10'
                  }`}>
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Usuario dropdown */}
          <div className="hidden md:block relative" ref={perfilRef}>
            <button onClick={() => setPerfilAbierto(!perfilAbierto)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-white/10 transition-colors">
              <AvatarCircle usuario={usuario} size="sm"/>
              <div className="text-left">
                <p className="text-white text-sm font-semibold leading-none">{usuario.nombre}</p>
                <p className="text-red-200 text-xs leading-none mt-0.5">{usuario.apellido}</p>
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${rolColor[usuario.rol] || rolColor.ESTUDIANTE}`}>
                {usuario.rol}
              </span>
              <ChevronDownIcon className={`w-4 h-4 text-red-200 transition-transform ${perfilAbierto ? 'rotate-180' : ''}`}/>
            </button>

            {perfilAbierto && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                <div className="px-4 py-3 border-b border-gray-50">
                  <p className="font-semibold text-gray-800 text-sm">{usuario.nombre} {usuario.apellido}</p>
                  <p className="text-xs text-gray-400 truncate">{usuario.email}</p>
                </div>
                <Link href="/dashboard/perfil"
                  onClick={() => setPerfilAbierto(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <UserCircleIcon className="w-4 h-4 text-gray-400"/>
                  Mi Perfil
                </Link>
                <button onClick={manejarCerrarSesion}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                  <ArrowRightOnRectangleIcon className="w-4 h-4"/>
                  Cerrar Sesión
                </button>
              </div>
            )}
          </div>

          {/* Botón menú móvil */}
          <button className="md:hidden text-white p-2 rounded-lg hover:bg-white/10"
            onClick={() => setMenuAbierto(!menuAbierto)}>
            {menuAbierto ? <XMarkIcon className="w-6 h-6"/> : <Bars3Icon className="w-6 h-6"/>}
          </button>
        </div>

        {/* Menú móvil */}
        {menuAbierto && (
          <div className="md:hidden border-t border-red-600/50 py-2 pb-4 space-y-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 text-red-100 hover:text-white hover:bg-white/10
                           px-4 py-2.5 text-sm font-medium transition-colors rounded-lg">
                <Icon className="w-5 h-5"/>
                {label}
              </Link>
            ))}
            <div className="border-t border-red-600/50 pt-2 mt-2 px-4 space-y-1">
              <Link href="/dashboard/perfil" onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 text-red-100 hover:text-white hover:bg-white/10
                           py-2.5 text-sm font-medium transition-colors rounded-lg">
                <UserCircleIcon className="w-5 h-5"/>
                Mi Perfil
              </Link>
              <button onClick={manejarCerrarSesion}
                className="w-full flex items-center gap-2 text-red-200 hover:text-white text-sm py-2">
                <ArrowRightOnRectangleIcon className="w-4 h-4"/>
                Cerrar Sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
