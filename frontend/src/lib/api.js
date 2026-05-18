import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('irca_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('irca_token');
      Cookies.remove('irca_usuario');
      if (typeof window !== 'undefined') window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login:            (datos) => api.post('/auth/login', datos),
  registro:         (datos) => api.post('/auth/registro', datos),
  perfil:           ()      => api.get('/auth/perfil'),
  actualizarPerfil: (datos) => api.put('/auth/perfil', datos),
};

export const cursosAPI = {
  listar:               ()                    => api.get('/cursos'),
  obtener:              (id)                  => api.get(`/cursos/${id}`),
  crear:                (datos)               => api.post('/cursos', datos),
  actualizar:           (id, datos)           => api.patch(`/cursos/${id}`, datos),
  listarEstudiantes:    ()                    => api.get('/cursos/estudiantes'),
  inscribirEstudiante:  (cursoId, estudianteId) => api.post(`/cursos/${cursoId}/inscribir`, { estudianteId }),
  desinscribir:         (cursoId, estudianteId) => api.delete(`/cursos/${cursoId}/inscribir/${estudianteId}`),
  crearTarea:           (cursoId, datos)      => api.post(`/cursos/${cursoId}/tareas`, datos),
  actualizarTarea:      (cursoId, tareaId, datos) => api.patch(`/cursos/${cursoId}/tareas/${tareaId}`, datos),
  eliminarTarea:        (cursoId, tareaId)    => api.delete(`/cursos/${cursoId}/tareas/${tareaId}`),
  crearClase:           (cursoId, datos)      => api.post(`/cursos/${cursoId}/clases`, datos),
  actualizarClase:      (cursoId, claseId, datos) => api.patch(`/cursos/${cursoId}/clases/${claseId}`, datos),
  eliminarClase:        (cursoId, claseId)    => api.delete(`/cursos/${cursoId}/clases/${claseId}`),
};

export const entregasAPI = {
  entregar:        (tareaId, formData) => api.post(`/entregas/${tareaId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  listarPorTarea:  (tareaId)           => api.get(`/entregas/tarea/${tareaId}`),
  calificar:       (entregaId, datos)  => api.patch(`/entregas/${entregaId}/calificar`, datos),
  misNotas:        ()                  => api.get('/entregas/mis-notas'),
  misTareas:       ()                  => api.get('/entregas/mis-tareas'),
};

export const liveAPI = {
  obtenerSala:    (claseId)          => api.get(`/live/${claseId}`),
  enviarMensaje:  (claseId, mensaje) => api.post(`/live/${claseId}/chat`, { mensaje }),
  historialChat:  (claseId)          => api.get(`/live/${claseId}/chat`),
};

export default api;
