import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Paquetes opcionales que solo se cargan en el servidor si están instalados.
  // No se intentan empaquetar en el bundle — se requieren en tiempo de ejecución.
  serverExternalPackages: ['resend', 'nodemailer', '@prisma/client'],
};

export default nextConfig;
