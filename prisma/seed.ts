// Carga las mesas iniciales en la base de datos
// Ejecutar con: npx prisma db seed
//
// Añadir a package.json:
//   "prisma": { "seed": "ts-node prisma/seed.ts" }

/* eslint-disable @typescript-eslint/no-require-imports */

import { MESAS } from '../lib/data';

async function main() {
  // @ts-ignore — @prisma/client es una dependencia opcional
  const { PrismaClient } = await import('@prisma/client');
  const db = new PrismaClient();

  console.log('Cargando mesas...');

  for (const mesa of MESAS) {
    await db.mesa.upsert({
      where: { id: mesa.id },
      update: mesa,
      create: mesa,
    });
  }

  console.log(`${MESAS.length} mesas cargadas correctamente.`);
  await db.$disconnect();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
