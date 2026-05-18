// =============================================
// Layout Raíz - IRCA LMS
// Envuelve toda la aplicación
// =============================================

import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/hooks/useAuth';

export const metadata = {
  title: 'IRCA - Sistema de Aprendizaje',
  description: 'Plataforma educativa del Instituto IRCA, El Salvador.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          {children}
          {/* Notificaciones tipo toast (éxito, error, info) */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { fontFamily: 'Inter, sans-serif', fontSize: '14px' },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
