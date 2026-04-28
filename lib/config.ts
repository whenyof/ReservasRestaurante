// Lee las variables de entorno y exporta flags de configuración.
// Importa este módulo en cualquier sitio para saber qué está activo.

export const config = {
  email: {
    // true si algún proveedor de email está configurado
    activo: !!(process.env.RESEND_API_KEY || process.env.SMTP_HOST),
    proveedor: process.env.RESEND_API_KEY
      ? 'resend'
      : process.env.SMTP_HOST
        ? 'smtp'
        : null,
    from: process.env.EMAIL_FROM ?? 'reservas@braseria.com',
    fromName: process.env.EMAIL_FROM_NAME ?? 'La Brasería de Martín',
    admin: process.env.EMAIL_ADMIN ?? '',
  },
  db: {
    // true si DATABASE_URL está definida
    activa: !!process.env.DATABASE_URL,
    url: process.env.DATABASE_URL ?? '',
  },
  siteUrl: process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000',
} as const;

// Imprime en consola qué integraciones están activas al arrancar
if (typeof window === 'undefined') {
  const emailStatus = config.email.activo
    ? `activo (${config.email.proveedor})`
    : 'no configurado — los emails se omiten';

  const dbStatus = config.db.activa
    ? 'activa — usando base de datos'
    : 'no configurada — usando memoria (reinicia al desplegar)';

  console.log(`[Config] Email: ${emailStatus}`);
  console.log(`[Config] Base de datos: ${dbStatus}`);
}
