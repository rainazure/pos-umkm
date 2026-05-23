/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',

  // Izinkan gambar dari subdomain tenant (logo, dll)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.ruangkasir.id',
      },
    ],
  },

  // Environment variable yang tersedia di client-side
  env: {
    NEXT_PUBLIC_APP_DOMAIN: process.env.NEXT_PUBLIC_APP_DOMAIN || 'ruangkasir.id',
  },
};

module.exports = nextConfig;
