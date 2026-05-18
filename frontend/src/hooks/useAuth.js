// =============================================
// Hook de Autenticación - IRCA LMS
// Maneja el estado global del usuario autenticado
// =============================================

'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';
import { authAPI } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al cargar la app, intentar restaurar sesión desde la cookie
  useEffect(() => {
    const restaurarSesion = async () => {
      const token = Cookies.get('irca_token');
      const usuarioGuardado = Cookies.get('irca_usuario');

      if (token && usuarioGuardado) {
        try {
          setUsuario(JSON.parse(usuarioGuardado));
          // Verificar que el token sigue siendo válido
          const { data } = await authAPI.perfil();
          setUsuario(data.usuario);
        } catch {
          // Token inválido o expirado → limpiar sesión
          cerrarSesion();
        }
      }
      setCargando(false);
    };

    restaurarSesion();
  }, []);

  const iniciarSesion = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });

    // Guardar token y datos del usuario en cookies (7 días)
    Cookies.set('irca_token', data.token, { expires: 7, sameSite: 'strict' });
    Cookies.set('irca_usuario', JSON.stringify(data.usuario), { expires: 7, sameSite: 'strict' });

    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const cerrarSesion = useCallback(() => {
    Cookies.remove('irca_token');
    Cookies.remove('irca_usuario');
    setUsuario(null);
  }, []);

  const esAdmin = usuario?.rol === 'ADMIN';
  const esDocente = usuario?.rol === 'DOCENTE';
  const esEstudiante = usuario?.rol === 'ESTUDIANTE';

  return (
    <AuthContext.Provider
      value={{ usuario, setUsuario, cargando, iniciarSesion, cerrarSesion, esAdmin, esDocente, esEstudiante }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook para consumir el contexto
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
