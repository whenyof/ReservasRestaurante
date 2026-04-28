// POST /api/emails/recordatorios
//
// Envía recordatorios a todos los clientes con reserva confirmada para mañana.
// Llama a este endpoint desde un cron job (Vercel Cron, GitHub Actions, etc.)
// cada día a las 12:00 h.
//
// Protección: requiere el header Authorization: Bearer <CRON_SECRET>
// Añade CRON_SECRET a tus variables de entorno.
//
// Ejemplo de Vercel Cron en vercel.json:
// {
//   "crons": [{ "path": "/api/emails/recordatorios", "schedule": "0 10 * * *" }]
// }

import { NextRequest, NextResponse } from 'next/server';
import { generarReservasIniciales } from '@/lib/data';
import { enviarRecordatorio } from '@/lib/email';
import { Reserva } from '@/lib/types';

function getStore(): Reserva[] {
  // DB:
  // import { listarReservas } from '@/lib/db/reservas';
  // return await listarReservas({ fecha: manana, estado: 'confirmada' });
  return generarReservasIniciales();
}

export async function POST(request: NextRequest) {
  // Protección por token (opcional pero recomendada)
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = request.headers.get('authorization');
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
  }

  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const mananaStr = manana.toISOString().split('T')[0];

  const reservas = getStore();
  const paraRecordatorio = reservas.filter(
    r => r.fecha === mananaStr && r.estado === 'confirmada'
  );

  let enviados = 0;
  let errores = 0;

  for (const reserva of paraRecordatorio) {
    try {
      await enviarRecordatorio(reserva);
      enviados++;
    } catch {
      errores++;
    }
  }

  return NextResponse.json({
    fecha: mananaStr,
    encontradas: paraRecordatorio.length,
    enviados,
    errores,
  });
}
