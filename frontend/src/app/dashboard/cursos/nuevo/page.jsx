'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { cursosAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  PhotoIcon,
  BookOpenIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

export default function NuevoCurso() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ nombre: '', descripcion: '', imagen: '' });
  const [preview, setPreview] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const manejarFoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('La imagen no puede superar 5 MB'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setForm(f => ({ ...f, imagen: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) { toast.error('El nombre del curso es obligatorio'); return; }
    setGuardando(true);
    try {
      const { data } = await cursosAPI.crear({
        nombre:      form.nombre.trim(),
        descripcion: form.descripcion.trim() || undefined,
        imagen:      form.imagen || undefined,
      });
      toast.success('¡Curso creado exitosamente!');
      router.push(`/dashboard/cursos/${data.curso.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear el curso');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()}
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeftIcon className="w-5 h-5"/>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Crear Nuevo Curso</h1>
          <p className="text-sm text-gray-400 mt-0.5">Configura los detalles de tu nuevo curso</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Portada */}
        <div className="card space-y-3">
          <h2 className="font-semibold text-gray-800">Portada del Curso</h2>
          <div
            onClick={() => fileRef.current?.click()}
            className="relative w-full h-48 rounded-2xl overflow-hidden cursor-pointer group
                       border-2 border-dashed border-gray-200 hover:border-red-400 transition-colors">
            {preview || form.imagen ? (
              <>
                <img src={preview || form.imagen} alt="portada"
                  className="w-full h-full object-cover"/>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity
                               flex items-center justify-center">
                  <p className="text-white text-sm font-medium">Cambiar imagen</p>
                </div>
              </>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center gap-2">
                <PhotoIcon className="w-12 h-12 text-gray-300"/>
                <p className="text-sm text-gray-400 font-medium">Haz clic para subir una portada</p>
                <p className="text-xs text-gray-300">JPG, PNG o GIF · Máx 5 MB</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={manejarFoto}/>

          {/* O URL directa */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
              O ingresa una URL de imagen
            </label>
            <input type="url" className="form-input" placeholder="https://..."
              value={form.imagen.startsWith('data:') ? '' : form.imagen}
              onChange={e => { setForm(f => ({...f, imagen: e.target.value})); setPreview(null); }}/>
          </div>
        </div>

        {/* Datos del curso */}
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-800">Información del Curso</h2>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Nombre del Curso <span className="text-red-500">*</span>
            </label>
            <input type="text" className="form-input" required
              placeholder="Ej: Introducción a la Programación Web"
              value={form.nombre}
              onChange={e => setForm(f => ({...f, nombre: e.target.value}))}/>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
              Descripción
            </label>
            <textarea className="form-input resize-none" rows={4}
              placeholder="Describe de qué trata el curso, qué aprenderán los estudiantes..."
              value={form.descripcion}
              onChange={e => setForm(f => ({...f, descripcion: e.target.value}))}/>
          </div>
        </div>

        {/* Vista previa */}
        <div className="card bg-gray-50 !py-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Vista Previa</p>
          <div className="flex items-center gap-4">
            <div className="w-20 h-14 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-red-800 to-red-600 flex items-center justify-center">
              {(preview || form.imagen) && !form.imagen.startsWith('invalid')
                ? <img src={preview || form.imagen} alt="preview" className="w-full h-full object-cover" onError={() => {}}/>
                : <BookOpenIcon className="w-7 h-7 text-white opacity-70"/>
              }
            </div>
            <div>
              <p className="font-semibold text-gray-800">{form.nombre || 'Nombre del curso'}</p>
              <p className="text-sm text-gray-400 line-clamp-1">{form.descripcion || 'Descripción del curso...'}</p>
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-3">
          <button type="button" onClick={() => router.back()}
            className="btn-secondary flex-1">
            Cancelar
          </button>
          <button type="submit" disabled={guardando}
            className="btn-primary flex-1 flex items-center justify-center gap-2">
            {guardando ? (
              <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Creando...</>
            ) : (
              <><CheckIcon className="w-4 h-4"/> Crear Curso</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
