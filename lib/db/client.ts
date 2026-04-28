// Cliente Prisma singleton — evita múltiples conexiones en desarrollo (hot-reload)
//
// Para activar:
//   npm install prisma @prisma/client
//   npx prisma migrate dev --name init

/* eslint-disable @typescript-eslint/no-explicit-any */

let _db: any = null;

export async function getDb(): Promise<any> {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      'DATABASE_URL no está definida. ' +
      'Configura la base de datos en .env.local siguiendo las instrucciones de CONFIGURACION.md'
    );
  }

  if (_db) return _db;

  try {
    // @ts-ignore — @prisma/client es una dependencia opcional
    const { PrismaClient } = await import('@prisma/client');

    const g = global as any;

    if (process.env.NODE_ENV === 'production') {
      _db = new PrismaClient();
    } else {
      if (!g._prisma) g._prisma = new PrismaClient();
      _db = g._prisma;
    }

    return _db;
  } catch {
    throw new Error(
      '@prisma/client no está instalado. Ejecuta: npm install prisma @prisma/client'
    );
  }
}
