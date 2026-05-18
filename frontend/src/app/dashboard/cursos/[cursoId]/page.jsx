'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { cursosAPI, entregasAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon, VideoCameraIcon, ClipboardDocumentListIcon,
  UserGroupIcon, PlayCircleIcon, CalendarDaysIcon, ClockIcon,
  PlusCircleIcon, PencilSquareIcon, TrashIcon, StarIcon,
  CheckCircleIcon, XMarkIcon, UserPlusIcon, ChevronDownIcon,
  BookOpenIcon, AcademicCapIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const TABS = ['Clases', 'Tareas', 'Estudiantes'];

// ── Modal genérico ──────────────────────────────────────────
function Modal({ titulo, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{titulo}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
            <XMarkIcon className="w-5 h-5"/>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ── Barra de progreso de nota ───────────────────────────────
function BarraNota({ nota, maximo }) {
  const pct = Math.round((nota / maximo) * 100);
  const color = pct >= 70 ? 'from-green-500 to-emerald-400' : pct >= 50 ? 'from-amber-500 to-yellow-400' : 'from-red-600 to-red-400';
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 rounded-full bg-gray-100 overflow-hidden">
        <div className={`h-full rounded-full bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }}/>
      </div>
      <span className="text-xs font-bold text-gray-600 w-16 text-right">{nota}/{maximo} ({pct}%)</span>
    </div>
  );
}

// ── Tab: Clases ─────────────────────────────────────────────
function TabClases({ curso, esDocente, onActualizar }) {
  const [modal, setModal] = useState(null); // null | 'nueva' | clase-obj
  const [form, setForm] = useState({ titulo: '', descripcion: '', enlaceVivo: '', enlaceGrabado: '', fechaInicio: '', duracion: '' });
  const [guardando, setGuardando] = useState(false);

  const abrirNueva = () => {
    setForm({ titulo: '', descripcion: '', enlaceVivo: '', enlaceGrabado: '', fechaInicio: '', duracion: '' });
    setModal('nueva');
  };
  const abrirEditar = (clase) => {
    setForm({
      titulo: clase.titulo, descripcion: clase.descripcion || '',
      enlaceVivo: clase.enlaceVivo || '', enlaceGrabado: clase.enlaceGrabado || '',
      fechaInicio: clase.fechaInicio ? clase.fechaInicio.slice(0, 16) : '',
      duracion: clase.duracion || '',
    });
    setModal(clase);
  };

  const guardar = async () => {
    if (!form.titulo.trim()) { toast.error('El título es obligatorio'); return; }
    setGuardando(true);
    try {
      const payload = {
        titulo:        form.titulo,
        descripcion:   form.descripcion || undefined,
        enlaceVivo:    form.enlaceVivo || undefined,
        enlaceGrabado: form.enlaceGrabado || undefined,
        fechaInicio:   form.fechaInicio ? new Date(form.fechaInicio).toISOString() : undefined,
        duracion:      form.duracion ? parseInt(form.duracion) : undefined,
      };
      if (modal === 'nueva') {
        await cursosAPI.crearClase(curso.id, payload);
        toast.success('Clase creada');
      } else {
        await cursosAPI.actualizarClase(curso.id, modal.id, payload);
        toast.success('Clase actualizada');
      }
      setModal(null);
      onActualizar();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar clase');
    } finally { setGuardando(false); }
  };

  const eliminar = async (claseId) => {
    if (!confirm('¿Eliminar esta clase? Esta acción no se puede deshacer.')) return;
    try {
      await cursosAPI.eliminarClase(curso.id, claseId);
      toast.success('Clase eliminada');
      onActualizar();
    } catch { toast.error('Error al eliminar'); }
  };

  return (
    <div className="space-y-3">
      {esDocente && (
        <div className="flex justify-end">
          <button onClick={abrirNueva} className="btn-primary flex items-center gap-1.5 text-sm !py-1.5">
            <PlusCircleIcon className="w-4 h-4"/> Nueva Clase
          </button>
        </div>
      )}
      {curso.clases.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <VideoCameraIcon className="w-12 h-12 mx-auto mb-3 opacity-20"/>
          <p className="font-medium">No hay clases registradas</p>
          {esDocente && <p className="text-sm mt-1">Crea la primera clase con el botón de arriba.</p>}
        </div>
      ) : curso.clases.map((clase) => (
        <div key={clase.id} className="card flex items-start gap-4 hover:shadow-md transition-shadow">
          <div className="p-3 rounded-xl bg-red-50 shrink-0">
            <VideoCameraIcon className="w-6 h-6 text-red-700"/>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-800">{clase.titulo}</h3>
            {clase.descripcion && <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{clase.descripcion}</p>}
            <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
              {clase.fechaInicio && (
                <span className="flex items-center gap-1">
                  <CalendarDaysIcon className="w-3.5 h-3.5"/>
                  {format(new Date(clase.fechaInicio), "d 'de' MMMM, HH:mm", { locale: es })}
                </span>
              )}
              {clase.duracion && (
                <span className="flex items-center gap-1">
                  <ClockIcon className="w-3.5 h-3.5"/>{clase.duracion} min
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            {clase.enlaceVivo && (
              <Link href={`/live/${clase.id}`}
                className="btn-primary text-xs flex items-center gap-1 !py-1.5">
                <PlayCircleIcon className="w-4 h-4"/> En Vivo
              </Link>
            )}
            {clase.enlaceGrabado && (
              <a href={clase.enlaceGrabado} target="_blank" rel="noopener noreferrer"
                className="btn-secondary text-xs flex items-center gap-1 !py-1.5">
                <VideoCameraIcon className="w-4 h-4"/> Grabación
              </a>
            )}
            {esDocente && (
              <div className="flex gap-1">
                <button onClick={() => abrirEditar(clase)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                  <PencilSquareIcon className="w-4 h-4"/>
                </button>
                <button onClick={() => eliminar(clase.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                  <TrashIcon className="w-4 h-4"/>
                </button>
              </div>
            )}
          </div>
        </div>
      ))}

      {modal && (
        <Modal titulo={modal === 'nueva' ? 'Nueva Clase' : 'Editar Clase'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Título *</label>
              <input className="form-input" value={form.titulo} onChange={e => setForm(f => ({...f, titulo: e.target.value}))} placeholder="Clase 1: Introducción..."/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Descripción</label>
              <textarea className="form-input resize-none" rows={3} value={form.descripcion} onChange={e => setForm(f => ({...f, descripcion: e.target.value}))} placeholder="Temas que se tratarán en la clase..."/>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Fecha y Hora</label>
                <input type="datetime-local" className="form-input" value={form.fechaInicio} onChange={e => setForm(f => ({...f, fechaInicio: e.target.value}))}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Duración (min)</label>
                <input type="number" min="1" className="form-input" value={form.duracion} onChange={e => setForm(f => ({...f, duracion: e.target.value}))} placeholder="90"/>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Enlace en Vivo (Jitsi/Zoom)</label>
              <input type="url" className="form-input" value={form.enlaceVivo} onChange={e => setForm(f => ({...f, enlaceVivo: e.target.value}))} placeholder="https://meet.jit.si/..."/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Enlace de Grabación</label>
              <input type="url" className="form-input" value={form.enlaceGrabado} onChange={e => setForm(f => ({...f, enlaceGrabado: e.target.value}))} placeholder="https://youtube.com/..."/>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={guardar} disabled={guardando} className="btn-primary flex-1">
                {guardando ? 'Guardando...' : 'Guardar Clase'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Tab: Tareas ─────────────────────────────────────────────
function TabTareas({ curso, esDocente, onActualizar }) {
  const [modal, setModal]         = useState(null); // null | 'nueva' | tarea-obj
  const [modalCalif, setModalCalif] = useState(null); // { entrega }
  const [entregas, setEntregas]   = useState({});
  const [expandida, setExpandida] = useState(null);
  const [formTarea, setFormTarea] = useState({ titulo: '', descripcion: '', fechaLimite: '', puntajeMaximo: 10 });
  const [formNota, setFormNota]   = useState({ nota: '', feedback: '' });
  const [guardando, setGuardando] = useState(false);

  const cargarEntregas = useCallback(async (tareaId) => {
    try {
      const { data } = await entregasAPI.listarPorTarea(tareaId);
      setEntregas(prev => ({ ...prev, [tareaId]: data.entregas }));
    } catch {}
  }, []);

  const toggleEntregas = (tareaId) => {
    if (expandida === tareaId) { setExpandida(null); return; }
    setExpandida(tareaId);
    cargarEntregas(tareaId);
  };

  const abrirNuevaTarea = () => {
    setFormTarea({ titulo: '', descripcion: '', fechaLimite: '', puntajeMaximo: 10 });
    setModal('nueva');
  };
  const abrirEditarTarea = (t) => {
    setFormTarea({
      titulo: t.titulo, descripcion: t.descripcion,
      fechaLimite: t.fechaLimite.slice(0, 16),
      puntajeMaximo: t.puntajeMaximo,
    });
    setModal(t);
  };

  const guardarTarea = async () => {
    if (!formTarea.titulo.trim() || !formTarea.descripcion.trim() || !formTarea.fechaLimite) {
      toast.error('Completa todos los campos obligatorios'); return;
    }
    setGuardando(true);
    try {
      const payload = {
        titulo: formTarea.titulo,
        descripcion: formTarea.descripcion,
        fechaLimite: new Date(formTarea.fechaLimite).toISOString(),
        puntajeMaximo: parseFloat(formTarea.puntajeMaximo),
      };
      if (modal === 'nueva') {
        await cursosAPI.crearTarea(curso.id, payload);
        toast.success('Tarea creada exitosamente');
      } else {
        await cursosAPI.actualizarTarea(curso.id, modal.id, payload);
        toast.success('Tarea actualizada');
      }
      setModal(null);
      onActualizar();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar tarea');
    } finally { setGuardando(false); }
  };

  const eliminarTarea = async (tareaId) => {
    if (!confirm('¿Eliminar esta tarea? Se eliminarán también todas las entregas.')) return;
    try {
      await cursosAPI.eliminarTarea(curso.id, tareaId);
      toast.success('Tarea eliminada');
      onActualizar();
    } catch { toast.error('Error al eliminar'); }
  };

  const abrirCalificar = (entrega, tarea) => {
    setFormNota({ nota: entrega.nota ?? '', feedback: entrega.feedback || '' });
    setModalCalif({ entrega, tarea });
  };

  const guardarNota = async () => {
    const nota = parseFloat(formNota.nota);
    if (isNaN(nota) || nota < 0 || nota > modalCalif.tarea.puntajeMaximo) {
      toast.error(`La nota debe estar entre 0 y ${modalCalif.tarea.puntajeMaximo}`); return;
    }
    if (!formNota.feedback.trim()) { toast.error('El feedback es obligatorio'); return; }
    setGuardando(true);
    try {
      await entregasAPI.calificar(modalCalif.entrega.id, { nota, feedback: formNota.feedback });
      toast.success('Nota guardada exitosamente');
      cargarEntregas(modalCalif.tarea.id);
      setModalCalif(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al calificar');
    } finally { setGuardando(false); }
  };

  return (
    <div className="space-y-4">
      {esDocente && (
        <div className="flex justify-end">
          <button onClick={abrirNuevaTarea} className="btn-primary flex items-center gap-1.5 text-sm !py-1.5">
            <PlusCircleIcon className="w-4 h-4"/> Nueva Tarea
          </button>
        </div>
      )}

      {curso.tareas.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-3 opacity-20"/>
          <p className="font-medium">No hay tareas asignadas</p>
          {esDocente && <p className="text-sm mt-1">Crea la primera tarea con el botón de arriba.</p>}
        </div>
      ) : curso.tareas.map((tarea) => {
        const vencida = new Date(tarea.fechaLimite) < new Date();
        const abierta = expandida === tarea.id;
        const entregasTarea = entregas[tarea.id] || [];
        return (
          <div key={tarea.id} className="card space-y-3 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{tarea.titulo}</h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed">{tarea.descripcion}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <CalendarDaysIcon className="w-3.5 h-3.5"/>
                    Límite: {format(new Date(tarea.fechaLimite), "d 'de' MMMM yyyy, HH:mm", { locale: es })}
                  </span>
                  <span className="flex items-center gap-1">
                    <StarIcon className="w-3.5 h-3.5"/>
                    Puntaje máximo: {tarea.puntajeMaximo}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 shrink-0">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                  vencida ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}>{vencida ? 'Vencida' : 'Activa'}</span>
                {esDocente && (
                  <>
                    <button onClick={() => abrirEditarTarea(tarea)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                      <PencilSquareIcon className="w-4 h-4"/>
                    </button>
                    <button onClick={() => eliminarTarea(tarea.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                      <TrashIcon className="w-4 h-4"/>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Sección de entregas para docente */}
            {esDocente && (
              <div className="border-t border-gray-50 pt-3">
                <button onClick={() => toggleEntregas(tarea.id)}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-700 font-medium transition-colors">
                  <ChevronDownIcon className={`w-4 h-4 transition-transform ${abierta ? 'rotate-180' : ''}`}/>
                  Ver entregas {abierta && entregasTarea.length > 0 ? `(${entregasTarea.length})` : ''}
                </button>

                {abierta && (
                  <div className="mt-3 space-y-2">
                    {entregasTarea.length === 0 ? (
                      <p className="text-sm text-gray-400 py-2 text-center">No hay entregas aún.</p>
                    ) : entregasTarea.map((e) => (
                      <div key={e.id} className="rounded-xl border border-gray-100 p-3 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-800 font-bold text-sm shrink-0">
                              {e.estudiante?.nombre?.[0]}{e.estudiante?.apellido?.[0]}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-800">
                                {e.estudiante?.nombre} {e.estudiante?.apellido}
                              </p>
                              <a href={e.urlArchivo} target="_blank" rel="noopener noreferrer"
                                className="text-xs text-red-600 hover:underline truncate block max-w-[180px]">
                                {e.nombreArchivo}
                              </a>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {e.nota != null ? (
                              <span className="text-sm font-bold text-green-700">
                                {e.nota}/{tarea.puntajeMaximo}
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">Sin calificar</span>
                            )}
                            <button onClick={() => abrirCalificar(e, tarea)}
                              className="btn-primary text-xs !py-1 !px-2.5 flex items-center gap-1">
                              <AcademicCapIcon className="w-3.5 h-3.5"/>
                              {e.nota != null ? 'Editar' : 'Calificar'}
                            </button>
                          </div>
                        </div>
                        {e.nota != null && (
                          <div className="mt-2">
                            <BarraNota nota={e.nota} maximo={tarea.puntajeMaximo}/>
                            {e.feedback && <p className="text-xs text-gray-500 mt-1 italic">"{e.feedback}"</p>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Modal Nueva/Editar Tarea */}
      {modal && (
        <Modal titulo={modal === 'nueva' ? 'Nueva Tarea' : 'Editar Tarea'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Título *</label>
              <input className="form-input" value={formTarea.titulo} onChange={e => setFormTarea(f => ({...f, titulo: e.target.value}))} placeholder="Tarea 1: Mi primera página web"/>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Indicaciones / Descripción *</label>
              <textarea className="form-input resize-none" rows={5} value={formTarea.descripcion}
                onChange={e => setFormTarea(f => ({...f, descripcion: e.target.value}))}
                placeholder="Describe qué debe hacer el estudiante, qué incluir en la entrega, criterios de evaluación..."/>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Fecha Límite *</label>
                <input type="datetime-local" className="form-input" value={formTarea.fechaLimite}
                  onChange={e => setFormTarea(f => ({...f, fechaLimite: e.target.value}))}/>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Puntaje Máximo</label>
                <input type="number" min="1" max="100" className="form-input" value={formTarea.puntajeMaximo}
                  onChange={e => setFormTarea(f => ({...f, puntajeMaximo: e.target.value}))} placeholder="10"/>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={guardarTarea} disabled={guardando} className="btn-primary flex-1">
                {guardando ? 'Guardando...' : 'Guardar Tarea'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal Calificar */}
      {modalCalif && (
        <Modal titulo={`Calificar — ${modalCalif.entrega.estudiante?.nombre} ${modalCalif.entrega.estudiante?.apellido}`}
          onClose={() => setModalCalif(null)}>
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-3 space-y-1">
              <p className="text-xs text-gray-500">Tarea</p>
              <p className="text-sm font-semibold text-gray-800">{modalCalif.tarea.titulo}</p>
              <a href={modalCalif.entrega.urlArchivo} target="_blank" rel="noopener noreferrer"
                className="text-xs text-red-600 hover:underline flex items-center gap-1">
                📎 {modalCalif.entrega.nombreArchivo}
              </a>
              <p className="text-xs text-gray-400">
                Entregado: {format(new Date(modalCalif.entrega.entregadoEn), "d MMM yyyy, HH:mm", { locale: es })}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Nota (0 – {modalCalif.tarea.puntajeMaximo}) *
              </label>
              <input type="number" min="0" max={modalCalif.tarea.puntajeMaximo} step="0.1" className="form-input"
                value={formNota.nota} onChange={e => setFormNota(f => ({...f, nota: e.target.value}))}
                placeholder={`0 – ${modalCalif.tarea.puntajeMaximo}`}/>
              {formNota.nota !== '' && !isNaN(parseFloat(formNota.nota)) && (
                <div className="mt-2">
                  <BarraNota nota={parseFloat(formNota.nota)} maximo={modalCalif.tarea.puntajeMaximo}/>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Retroalimentación *
              </label>
              <textarea className="form-input resize-none" rows={4} value={formNota.feedback}
                onChange={e => setFormNota(f => ({...f, feedback: e.target.value}))}
                placeholder="Escribe comentarios constructivos para el estudiante..."/>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModalCalif(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={guardarNota} disabled={guardando} className="btn-primary flex-1 flex items-center justify-center gap-1">
                <CheckCircleIcon className="w-4 h-4"/>
                {guardando ? 'Guardando...' : 'Guardar Nota'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Tab: Estudiantes ────────────────────────────────────────
function TabEstudiantes({ curso, esDocente, onActualizar }) {
  const [todos, setTodos]       = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalInscribir, setModalInscribir] = useState(false);
  const [inscribiendo, setInscribiendo]     = useState(false);

  useEffect(() => {
    if (esDocente) {
      cursosAPI.listarEstudiantes()
        .then(({ data }) => setTodos(data.estudiantes))
        .catch(() => {});
    }
  }, [esDocente]);

  const inscritos = new Set(curso.inscripciones.map(i => i.estudiante.id));
  const disponibles = todos.filter(e =>
    !inscritos.has(e.id) &&
    (`${e.nombre} ${e.apellido} ${e.email}`).toLowerCase().includes(busqueda.toLowerCase())
  );

  const inscribir = async (estudianteId) => {
    setInscribiendo(true);
    try {
      await cursosAPI.inscribirEstudiante(curso.id, estudianteId);
      toast.success('Estudiante inscrito');
      onActualizar();
      setModalInscribir(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al inscribir');
    } finally { setInscribiendo(false); }
  };

  const desinscribir = async (estudianteId, nombre) => {
    if (!confirm(`¿Remover a ${nombre} del curso?`)) return;
    try {
      await cursosAPI.desinscribir(curso.id, estudianteId);
      toast.success('Estudiante removido');
      onActualizar();
    } catch { toast.error('Error al remover'); }
  };

  return (
    <div className="space-y-4">
      {esDocente && (
        <div className="flex justify-end">
          <button onClick={() => setModalInscribir(true)}
            className="btn-primary flex items-center gap-1.5 text-sm !py-1.5">
            <UserPlusIcon className="w-4 h-4"/> Inscribir Estudiante
          </button>
        </div>
      )}

      <div className="card space-y-1 !p-0 overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-50">
          <UserGroupIcon className="w-5 h-5 text-gray-400"/>
          <h3 className="font-semibold text-gray-700">
            Estudiantes inscritos ({curso.inscripciones.length})
          </h3>
        </div>

        {curso.inscripciones.length === 0 ? (
          <p className="text-sm text-gray-400 py-10 text-center">No hay estudiantes inscritos aún.</p>
        ) : (
          <ul className="divide-y divide-gray-50">
            {curso.inscripciones.map((ins) => (
              <li key={ins.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 transition-colors">
                {ins.estudiante.avatar ? (
                  <img src={ins.estudiante.avatar} alt="avatar" className="w-9 h-9 rounded-full object-cover shrink-0"/>
                ) : (
                  <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center text-red-800 font-bold text-sm shrink-0">
                    {ins.estudiante.nombre[0]}{ins.estudiante.apellido[0]}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">
                    {ins.estudiante.nombre} {ins.estudiante.apellido}
                  </p>
                  <p className="text-xs text-gray-400 truncate">{ins.estudiante.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    ins.activo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>{ins.activo ? 'Activo' : 'Inactivo'}</span>
                  {esDocente && (
                    <button onClick={() => desinscribir(ins.estudiante.id, `${ins.estudiante.nombre} ${ins.estudiante.apellido}`)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors">
                      <XMarkIcon className="w-4 h-4"/>
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modal inscribir */}
      {modalInscribir && (
        <Modal titulo="Inscribir Estudiante" onClose={() => { setModalInscribir(false); setBusqueda(''); }}>
          <div className="space-y-3">
            <input className="form-input" placeholder="Buscar por nombre o correo..."
              value={busqueda} onChange={e => setBusqueda(e.target.value)} autoFocus/>
            <div className="max-h-72 overflow-y-auto space-y-1">
              {disponibles.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">
                  {busqueda ? 'No se encontraron estudiantes.' : 'Todos los estudiantes ya están inscritos.'}
                </p>
              ) : disponibles.map((e) => (
                <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center text-red-800 font-bold text-sm shrink-0">
                    {e.nombre[0]}{e.apellido[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">{e.nombre} {e.apellido}</p>
                    <p className="text-xs text-gray-400 truncate">{e.email}</p>
                  </div>
                  <button onClick={() => inscribir(e.id)} disabled={inscribiendo}
                    className="btn-primary text-xs !py-1 !px-3">
                    Inscribir
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Página principal ────────────────────────────────────────
export default function DetalleCurso() {
  const { cursoId } = useParams();
  const router = useRouter();
  const { esDocente, esAdmin } = useAuth();
  const puedeEditar = esDocente || esAdmin;

  const [curso, setCurso]   = useState(null);
  const [cargando, setCargando] = useState(true);
  const [tab, setTab]       = useState('Clases');

  const cargarCurso = useCallback(() => {
    setCargando(true);
    cursosAPI.obtener(cursoId)
      .then(({ data }) => setCurso(data.curso))
      .catch(() => router.push('/dashboard/cursos'))
      .finally(() => setCargando(false));
  }, [cursoId]);

  useEffect(() => { cargarCurso(); }, [cargarCurso]);

  if (cargando || !curso) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/3"/>
      <div className="h-48 bg-gray-100 rounded-2xl"/>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Encabezado con portada */}
      <div className="card !p-0 overflow-hidden">
        {curso.imagen ? (
          <div className="w-full h-36 relative">
            <img src={curso.imagen} alt="portada" className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"/>
            <div className="absolute bottom-0 left-0 p-5">
              <h1 className="text-2xl font-bold text-white">{curso.nombre}</h1>
              {curso.descripcion && <p className="text-white/80 text-sm mt-0.5">{curso.descripcion}</p>}
            </div>
            <button onClick={() => router.back()}
              className="absolute top-3 left-3 p-1.5 bg-white/20 backdrop-blur-sm rounded-lg text-white hover:bg-white/30 transition-colors">
              <ArrowLeftIcon className="w-5 h-5"/>
            </button>
          </div>
        ) : (
          <div className="w-full h-28 bg-gradient-to-br from-red-800 to-red-600 flex items-center gap-4 px-6">
            <button onClick={() => router.back()} className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 shrink-0">
              <ArrowLeftIcon className="w-5 h-5"/>
            </button>
            <div>
              <h1 className="text-xl font-bold text-white">{curso.nombre}</h1>
              {curso.descripcion && <p className="text-red-200 text-sm mt-0.5">{curso.descripcion}</p>}
            </div>
          </div>
        )}
        <div className="px-6 py-3 flex items-center gap-4 text-xs text-gray-500 border-t border-gray-50">
          <span>Docente: {curso.docente.nombre} {curso.docente.apellido}</span>
          <span>·</span>
          <span>{curso._count?.inscripciones || 0} estudiantes inscritos</span>
          <span>·</span>
          <span>{curso.clases.length} clases</span>
          <span>·</span>
          <span>{curso.tareas.length} tareas</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-1">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                tab === t ? 'border-red-700 text-red-700' : 'border-transparent text-gray-400 hover:text-gray-700'
              }`}>{t}</button>
          ))}
        </nav>
      </div>

      {tab === 'Clases'      && <TabClases      curso={curso} esDocente={puedeEditar} onActualizar={cargarCurso}/>}
      {tab === 'Tareas'      && <TabTareas      curso={curso} esDocente={puedeEditar} onActualizar={cargarCurso}/>}
      {tab === 'Estudiantes' && <TabEstudiantes curso={curso} esDocente={puedeEditar} onActualizar={cargarCurso}/>}
    </div>
  );
}
