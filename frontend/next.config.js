/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Dominios permitidos para imágenes (avatares, portadas)
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'ui-avatars.com' },
    ],
  },
};

module.exports = nextConfig;
