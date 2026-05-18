// =============================================
// Sala de Clase en Vivo - IRCA LMS
// Integración con Jitsi Meet (gratuito y open-source)
//
// Jitsi Meet es ideal para El Salvador:
//   - 100% gratuito y open-source
//   - Sin límite de participantes en meet.jit.si
//   - Puede autohospedarse en servidor propio
//   - Audio/video HD, compartir pantalla, chat
// =============================================

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { liveAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';
import {
  MicrophoneIcon,
  VideoCameraIcon,
  ChatBubbleLeftRightIcon,
  ArrowRightOnRectangleIcon,
  VideoCameraSlashIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline';

export default function LiveClassRoom({ claseId, onSalir }) {
  const { usuario } = useAuth();
  const jitsiContenedor = useRef(null);
  const apiJitsi = useRef(null);

  const [datosSala, setDatosSala] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [jitsiListo, setJitsiListo] = useState(false);

  // Estado del chat integrado
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [chatVisible, setChatVisible] = useState(false);
  const chatRef = useRef(null);

  // Estado de controles de A/V
  const [microfonoActivo, setMicrofonoActivo] = useState(true);
  const [camaraActiva, setCamaraActiva] = useState(true);

  // --- Cargar datos de la sala desde el backend ---
  useEffect(() => {
    liveAPI
      .obtenerSala(claseId)
      .then(({ data }) => {
        setDatosSala(data);
        cargarHistorialChat();
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'No se pudo cargar la sala de clase.');
      })
      .finally(() => setCargando(false));
  }, [claseId]);

  // --- Inicializar la API de Jitsi Meet ---
  useEffect(() => {
    if (!datosSala || !jitsiContenedor.current) return;

    // Cargar el script de Jitsi dinámicamente (solo en el navegador)
    const cargarJitsi = () => {
      const { roomId, dominio, displayName, esModerador } = datosSala.sala;

      const opciones = {
        roomName: roomId,
        width: '100%',
        height: '100%',
        parentNode: jitsiContenedor.current,
        lang: 'es',
        userInfo: {
          displayName,
          email: usuario.email,
        },
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          // Ocultar el chat nativo de Jitsi (usamos el nuestro)
          toolbarButtons: [
            'microphone', 'camera', 'desktop', 'fullscreen',
            'fodeviceselection', 'hangup', 'participants-pane',
            'settings', 'raisehand', 'tileview', 'videoquality',
          ],
          // Configuración de seguridad
          enableClosePage: false,
          disableInviteFunctions: !esModerador,
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          BRAND_WATERMARK_LINK: '',
          APP_NAME: 'IRCA LMS',
          NATIVE_APP_NAME: 'IRCA LMS',
          DEFAULT_BACKGROUND: '#1e3a8a',
          TOOLBAR_BUTTONS: [],
        },
      };

      // Crear instancia de la API de Jitsi
      apiJitsi.current = new window.JitsiMeetExternalAPI(dominio, opciones);

      // Eventos de Jitsi
      apiJitsi.current.addEventListener('videoConferenceJoined', () => {
        setJitsiListo(true);
        toast.success('Te has unido a la clase en vivo');
      });

      apiJitsi.current.addEventListener('videoConferenceLeft', () => {
        toast('Has salido de la clase.');
        if (onSalir) onSalir();
      });

      apiJitsi.current.addEventListener('audioMuteStatusChanged', ({ muted }) => {
        setMicrofonoActivo(!muted);
      });

      apiJitsi.current.addEventListener('videoMuteStatusChanged', ({ muted }) => {
        setCamaraActiva(!muted);
      });
    };

    // Verificar si el script de Jitsi ya está cargado
    if (window.JitsiMeetExternalAPI) {
      cargarJitsi();
    } else {
      const script = document.createElement('script');
      script.src = `https://${datosSala.sala.dominio}/external_api.js`;
      script.async = true;
      script.onload = cargarJitsi;
      script.onerror = () => setError('No se pudo cargar el módulo de videollamada.');
      document.head.appendChild(script);
    }

    // Limpiar al desmontar
    return () => {
      if (apiJitsi.current) {
        apiJitsi.current.dispose();
        apiJitsi.current = null;
      }
    };
  }, [datosSala, usuario]);

  // --- Controles de Audio y Video via API de Jitsi ---
  const toggleMicrofono = useCallback(() => {
    apiJitsi.current?.executeCommand('toggleAudio');
  }, []);

  const toggleCamara = useCallback(() => {
    apiJitsi.current?.executeCommand('toggleVideo');
  }, []);

  const salirDeClase = useCallback(() => {
    apiJitsi.current?.executeCommand('hangup');
    if (onSalir) onSalir();
  }, [onSalir]);

  // --- Chat Integrado ---
  const cargarHistorialChat = useCallback(async () => {
    try {
      const { data } = await liveAPI.historialChat(claseId);
      setMensajes(data.mensajes);
    } catch {
      // El chat es opcional; no mostrar error crítico
    }
  }, [claseId]);

  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    try {
      const { data } = await liveAPI.enviarMensaje(claseId, nuevoMensaje.trim());
      setMensajes((prev) => [...prev, data.mensaje]);
      setNuevoMensaje('');
      // Scroll al final del chat
      setTimeout(() => {
        chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
      }, 50);
    } catch {
      toast.error('No se pudo enviar el mensaje.');
    }
  };

  // --- Pantallas de carga y error ---
  if (cargando) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-900 rounded-xl">
        <div className="text-center text-white">
          <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full
                          animate-spin mx-auto mb-3" />
          <p>Conectando a la clase en vivo...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-red-50 rounded-xl border border-red-200">
        <div className="text-center text-red-700">
          <VideoCameraSlashIcon className="w-12 h-12 mx-auto mb-3 opacity-70" />
          <p className="font-medium">{error}</p>
          <button onClick={onSalir} className="btn-secondary mt-4 text-sm">
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[80vh]">

      {/* Panel principal: videollamada de Jitsi */}
      <div className="flex-1 flex flex-col bg-gray-900 rounded-xl overflow-hidden">

        {/* Encabezado de la clase */}
        <div className="px-4 py-3 bg-gray-800 flex items-center justify-between">
          <div>
            <h2 className="text-white font-semibold text-sm">{datosSala?.clase.titulo}</h2>
            <p className="text-gray-400 text-xs">Clase en vivo · IRCA LMS</p>
          </div>
          {datosSala?.sala.esModerador && (
            <span className="bg-yellow-500 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
              MODERADOR
            </span>
          )}
        </div>

        {/* Contenedor de Jitsi Meet */}
        <div ref={jitsiContenedor} className="flex-1" style={{ minHeight: 0 }} />

        {/* Barra de controles personalizada */}
        <div className="px-4 py-3 bg-gray-800 flex items-center justify-center gap-4">
          <button
            onClick={toggleMicrofono}
            title={microfonoActivo ? 'Silenciar micrófono' : 'Activar micrófono'}
            className={`p-3 rounded-full transition-colors ${
              microfonoActivo
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            <MicrophoneIcon className="w-5 h-5" />
          </button>

          <button
            onClick={toggleCamara}
            title={camaraActiva ? 'Apagar cámara' : 'Encender cámara'}
            className={`p-3 rounded-full transition-colors ${
              camaraActiva
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            <VideoCameraIcon className="w-5 h-5" />
          </button>

          <button
            onClick={() => setChatVisible(!chatVisible)}
            title="Chat de clase"
            className="p-3 rounded-full bg-blue-700 hover:bg-blue-600 text-white transition-colors lg:hidden"
          >
            <ChatBubbleLeftRightIcon className="w-5 h-5" />
          </button>

          <button
            onClick={salirDeClase}
            title="Salir de la clase"
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Panel lateral: Chat */}
      <div
        className={`w-full lg:w-72 flex flex-col bg-white rounded-xl border border-gray-200
                    ${chatVisible ? 'flex' : 'hidden lg:flex'}`}
      >
        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
          <ChatBubbleLeftRightIcon className="w-5 h-5 text-blue-800" />
          <h3 className="font-semibold text-gray-800 text-sm">Chat de Clase</h3>
        </div>

        {/* Lista de mensajes */}
        <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
          {mensajes.length === 0 ? (
            <p className="text-xs text-gray-400 text-center mt-4">
              Sé el primero en escribir...
            </p>
          ) : (
            mensajes.map((msg) => {
              const esMio = msg.usuarioId === usuario.id;
              return (
                <div key={msg.id} className={`flex ${esMio ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                      esMio
                        ? 'bg-blue-800 text-white rounded-br-none'
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    }`}
                  >
                    {!esMio && (
                      <p className="text-xs font-semibold mb-0.5 text-blue-700">
                        {msg.usuario.nombre}{' '}
                        {msg.usuario.rol === 'DOCENTE' && '(Docente)'}
                      </p>
                    )}
                    <p>{msg.mensaje}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input para escribir mensaje */}
        <form onSubmit={enviarMensaje} className="p-3 border-t border-gray-100 flex gap-2">
          <input
            type="text"
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            placeholder="Escribe un mensaje..."
            maxLength={500}
            className="form-input text-sm flex-1"
          />
          <button
            type="submit"
            disabled={!nuevoMensaje.trim()}
            className="p-2 bg-blue-800 text-white rounded-lg hover:bg-blue-900
                       disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <PaperAirplaneIcon className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
