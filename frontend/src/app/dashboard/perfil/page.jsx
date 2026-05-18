'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { authAPI, entregasAPI } from '@/lib/api';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import {
  UserCircleIcon,
  PencilSquareIcon,
  CheckIcon,
  XMarkIcon,
  AcademicCapIcon,
  CameraIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';

// Barra de progreso de nota
function BarraNota({ titulo, nota, maximo = 10 }) {
  const pct = Math.round((nota / maximo) * 100);
  const color = pct >= 70 ? 'from-green-500 to-emerald-400' : pct >= 50 ? 'from-amber-500 to-yellow-400' : 'from-red-600 to-red-400';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-600 font-medium truncate max-w-[70%]">{titulo}</span>
        <span className="font-bold text-gray-700">{nota}/{maximo} · {pct}%</span>
      </div>
      <div className="progress-bar">
        <div className={`progress-fill bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }}/>
      </div>
    </div>
  );
}

// Círculo de porcentaje SVG
function CirculoPromedio({ pct }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = pct >= 70 ? '#16a34a' : pct >= 50 ? '#f59e0b' : '#b91c1c';
  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg className="absolute inset-0 -rotate-90" width="144" height="144" viewBox="0 0 144 144">
        <circle cx="72" cy="72" r={r} fill="none" stroke="#f3f4f6" strokeWidth="12"/>
        <circle cx="72" cy="72" r={r} fill="none" stroke={color} strokeWidth="12"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }}/>
      </svg>
      <div className="text-center z-10">
        <p className="text-3xl font-extrabold text-gray-800">{pct}%</p>
        <p className="text-xs text-gray-400 font-medium">Promedio</p>
      </div>
    </div>
  );
}

export default function PaginaPerfil() {
  const { usuario, setUsuario } = useAuth();
  const [perfil, setPerfil] = useState(null);
  const [notas, setNotas] = useState(null);
  const [editando, setEditando] = useState(false);
  const [cambiandoPassword, setCambiandoPassword] = useState(false);
  const [form, setForm] = useState({ nombre: '', apellido: '', avatar: '' });
  const [passForm, setPassForm] = useState({ passwordActual: '', passwordNueva: '', confirmar: '' });
  const [guardando, setGuardando] = useState(false);
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    authAPI.perfil().then(rPerfil => {
      const u = rPerfil.data.usuario;
      setPerfil(u);
      setForm({ nombre: u.nombre, apellido: u.apellido, avatar: u.avatar || '' });
      if (u.rol === 'ESTUDIANTE') {
        entregasAPI.misNotas().then(rNotas => setNotas(rNotas.data.resumen)).catch(console.error);
      }
    }).catch(console.error);
  }, []);

  // Convierte imagen local a base64 / URL Data para preview
  const manejarFoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('La imagen no puede superar 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreviewAvatar(ev.target.result);
      setForm(f => ({ ...f, avatar: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const guardarPerfil = async () => {
    setGuardando(true);
    try {
      const { data } = await authAPI.actualizarPerfil({
        nombre:  form.nombre,
        apellido: form.apellido,
        avatar:  form.avatar || null,
      });
      setPerfil(data.usuario);
      // Actualizar cookie de sesión
      const cookieUser = JSON.parse(Cookies.get('irca_usuario') || '{}');
      const actualizado = { ...cookieUser, ...data.usuario };
      Cookies.set('irca_usuario', JSON.stringify(actualizado), { expires: 7, sameSite: 'strict' });
      if (setUsuario) setUsuario(actualizado);
      toast.success('Perfil actualizado ✓');
      setEditando(false);
      setPreviewAvatar(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al actualizar perfil');
    } finally {
      setGuardando(false);
    }
  };

  const guardarPassword = async () => {
    if (passForm.passwordNueva !== passForm.confirmar) {
      toast.error('Las contraseñas nuevas no coinciden');
      return;
    }
    if (passForm.passwordNueva.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    setGuardando(true);
    try {
      await authAPI.actualizarPerfil({
        passwordActual: passForm.passwordActual,
        passwordNueva:  passForm.passwordNueva,
      });
      toast.success('Contraseña actualizada ✓');
      setCambiandoPassword(false);
      setPassForm({ passwordActual: '', passwordNueva: '', confirmar: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cambiar contraseña');
    } finally {
      setGuardando(false);
    }
  };

  const cancelarEdicion = () => {
    if (perfil) setForm({ nombre: perfil.nombre, apellido: perfil.apellido, avatar: perfil.avatar || '' });
    setPreviewAvatar(null);
    setEditando(false);
  };

  if (!perfil) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-red-700 border-t-transparent rounded-full animate-spin"/>
      </div>
    );
  }

  const avatarSrc = previewAvatar || perfil.avatar;
  const iniciales = `${perfil.nombre[0]}${perfil.apellido[0]}`.toUpperCase();
  const promedio  = notas?.promedioGeneral;
  const promPct   = promedio != null ? Math.round((promedio / 10) * 100) : 0;
  const rolLabels = { ADMIN: 'Administrador', DOCENTE: 'Docente', ESTUDIANTE: 'Estudiante' };

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Encabezado */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-sm text-gray-400 mt-0.5">Gestiona tu información personal y académica</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Panel izquierdo — Avatar + resumen */}
        <div className="space-y-4">
          {/* Tarjeta de avatar */}
          <div className="card text-center space-y-4">
            <div className="relative inline-block mx-auto">
              {avatarSrc ? (
                <img src={avatarSrc} alt="avatar"
                  className="w-28 h-28 rounded-full object-cover border-4 border-red-100 shadow-lg mx-auto"/>
              ) : (
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-red-700 to-red-500
                                flex items-center justify-center border-4 border-red-100 shadow-lg mx-auto">
                  <span className="text-white font-black text-3xl">{iniciales}</span>
                </div>
              )}
              {editando && (
                <button onClick={() => fileRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-red-700 rounded-full flex items-center
                             justify-center text-white shadow-md hover:bg-red-800 transition-colors">
                  <CameraIcon className="w-4 h-4"/>
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={manejarFoto}/>
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">{perfil.nombre} {perfil.apellido}</h2>
              <p className="text-sm text-gray-400">{perfil.email}</p>
              <span className="inline-block mt-2 bg-red-100 text-red-800 text-xs font-bold px-3 py-1 rounded-full">
                {rolLabels[perfil.rol] || perfil.rol}
              </span>
            </div>

            {!editando ? (
              <button onClick={() => setEditando(true)}
                className="btn-ghost-red w-full flex items-center justify-center gap-2 text-sm">
                <PencilSquareIcon className="w-4 h-4"/> Editar Perfil
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={guardarPerfil} disabled={guardando}
                  className="btn-primary flex-1 flex items-center justify-center gap-1 text-sm !py-1.5">
                  <CheckIcon className="w-4 h-4"/> {guardando ? 'Guardando...' : 'Guardar'}
                </button>
                <button onClick={cancelarEdicion}
                  className="btn-secondary flex items-center gap-1 text-sm !py-1.5 !px-3">
                  <XMarkIcon className="w-4 h-4"/>
                </button>
              </div>
            )}
          </div>

          {/* Rendimiento académico */}
          {notas != null && (
            <div className="card space-y-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <AcademicCapIcon className="w-5 h-5 text-red-700"/> Rendimiento
              </h3>
              <div className="flex justify-center">
                <CirculoPromedio pct={promPct}/>
              </div>
              <div className="text-center space-y-0.5">
                <p className="text-2xl font-extrabold text-gray-800">
                  {promedio != null ? `${promedio}/10` : 'N/A'}
                </p>
                <p className="text-xs text-gray-400">
                  {notas.totalCalificadas} tarea{notas.totalCalificadas !== 1 ? 's' : ''} calificada{notas.totalCalificadas !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Panel derecho */}
        <div className="lg:col-span-2 space-y-4">

          {/* Formulario de datos */}
          <div className="card space-y-5">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <UserCircleIcon className="w-5 h-5 text-red-700"/> Datos Personales
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Nombre
                </label>
                {editando ? (
                  <input className="form-input" value={form.nombre}
                    onChange={e => setForm(f => ({...f, nombre: e.target.value}))}/>
                ) : (
                  <p className="text-gray-800 font-medium py-2.5 px-4 bg-gray-50 rounded-xl">{perfil.nombre}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Apellido
                </label>
                {editando ? (
                  <input className="form-input" value={form.apellido}
                    onChange={e => setForm(f => ({...f, apellido: e.target.value}))}/>
                ) : (
                  <p className="text-gray-800 font-medium py-2.5 px-4 bg-gray-50 rounded-xl">{perfil.apellido}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                  Correo Electrónico
                </label>
                <p className="text-gray-500 py-2.5 px-4 bg-gray-50 rounded-xl">{perfil.email}</p>
              </div>
              {editando && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    URL de Foto de Perfil (opcional)
                  </label>
                  <input className="form-input" placeholder="https://..." value={form.avatar}
                    onChange={e => { setForm(f => ({...f, avatar: e.target.value})); setPreviewAvatar(null); }}/>
                  <p className="text-xs text-gray-400 mt-1">O usa el botón de cámara para subir una foto local.</p>
                </div>
              )}
            </div>
          </div>

          {/* Cambiar contraseña */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <ShieldCheckIcon className="w-5 h-5 text-red-700"/> Contraseña
              </h3>
              {!cambiandoPassword ? (
                <button onClick={() => setCambiandoPassword(true)}
                  className="text-sm text-red-700 hover:underline font-medium">
                  Cambiar contraseña
                </button>
              ) : (
                <button onClick={() => { setCambiandoPassword(false); setPassForm({passwordActual:'',passwordNueva:'',confirmar:''}); }}
                  className="text-sm text-gray-400 hover:text-gray-600">
                  Cancelar
                </button>
              )}
            </div>

            {!cambiandoPassword ? (
              <p className="text-sm text-gray-400 py-2">••••••••••••</p>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    Contraseña Actual
                  </label>
                  <input type="password" className="form-input" placeholder="••••••••"
                    value={passForm.passwordActual}
                    onChange={e => setPassForm(f => ({...f, passwordActual: e.target.value}))}/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    Nueva Contraseña
                  </label>
                  <input type="password" className="form-input" placeholder="Mín. 8 caracteres, una mayúscula y un número"
                    value={passForm.passwordNueva}
                    onChange={e => setPassForm(f => ({...f, passwordNueva: e.target.value}))}/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    Confirmar Nueva Contraseña
                  </label>
                  <input type="password" className="form-input" placeholder="••••••••"
                    value={passForm.confirmar}
                    onChange={e => setPassForm(f => ({...f, confirmar: e.target.value}))}/>
                </div>
                <button onClick={guardarPassword} disabled={guardando}
                  className="btn-primary w-full text-sm">
                  {guardando ? 'Guardando...' : 'Actualizar Contraseña'}
                </button>
              </div>
            )}
          </div>

          {/* Historial de notas */}
          {notas?.notas?.length > 0 && (
            <div className="card space-y-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <AcademicCapIcon className="w-5 h-5 text-red-700"/> Calificaciones por Tarea
              </h3>
              <div className="space-y-3">
                {notas.notas.map((n, i) => (
                  <BarraNota key={i} titulo={n.tarea?.titulo || `Tarea ${i+1}`} nota={n.nota} maximo={n.tarea?.puntajeMaximo || 10}/>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
