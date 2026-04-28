// GET  /api/reservas           — lista reservas (con filtros opcionales por query string)
// POST /api/reservas           — crea una nueva reserva y envía email de confirmación
//
// Query params opcionales para GET:
//   ?fecha=YYYY-MM-DD
//   ?estado=pendiente|confirmada|completada|cancelada|no-show

import { NextRequest, NextResponse } from 'next/server';
import { generarReservasIniciales, MESAS } from '@/lib/data';
import { asignarMesaAutomatica, generarIdReserva } from '@/lib/utils';
import { enviarConfirmacion } from '@/lib/email';
import { Reserva } from '@/lib/types';

// ─── Datos en memoria ────────────────────────────────────────────────────────
// Reemplaza todo este bloque por las funciones de @/lib/db/reservas cuando actives la DB
let _reservas: Reserva[] | null = null;
function getStore() {
  if (!_reservas) _reservas = generarReservasIniciales();
  return _reservas;
}
// ────────────────────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fecha = searchParams.get('fecha');
  const estado = searchParams.get('estado');

  // ── Intercambio DB ──────────────────────────────────────────────────────
  // Memoria:
  let reservas = getStore();
  // DB:
  // import { listarReservas } from '@/lib/db/reservas';
  // let reservas = await listarReservas({ fecha: fecha ?? undefined, estado: estado as any ?? undefined });
  // ────────────────────────────────────────────────────────────────────────

  if (fecha) reservas = reservas.filter(r => r.fecha === fecha);
  if (estado) reservas = reservas.filter(r => r.estado === estado);

  return NextResponse.json({ reservas });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const { nombre, email, telefono, fecha, hora, personas, zona, notas } = body;

  if (!nombre || !email || !telefono || !fecha || !hora || !personas) {
    return NextResponse.json(
      { error: 'Faltan campos obligatorios: nombre, email, telefono, fecha, hora, personas' },
      { status: 400 }
    );
  }

  // ── Intercambio DB ──────────────────────────────────────────────────────
  // Memoria:
  const store = getStore();
  const { id, numero } = generarIdReserva(store);
  const mesaId = asignarMesaAutomatica(personas, zona ?? 'Sin preferencia', fecha, hora, 90, store);

  const nueva: Reserva = {
    id,
    numero,
    nombre,
    email,
    telefono,
    fecha,
    hora,
    personas,
    duracion: 90,
    mesaId,
    zona: zona ?? 'Sin preferencia',
    notas: notas ?? '',
    estado: 'confirmada',
    creadaEn: new Date().toISOString(),
  };
  store.push(nueva);

  // DB:
  // import { crearReservaDB } from '@/lib/db/reservas';
  // import { asignarMesaAutomatica } from '@/lib/utils';
  // import { listarReservas } from '@/lib/db/reservas';
  // const reservasExistentes = await listarReservas({ fecha });
  // const mesaId = asignarMesaAutomatica(personas, zona, fecha, hora, 90, reservasExistentes);
  // const nueva = await crearReservaDB({ nombre, email, telefono, fecha, hora, personas,
  //   duracion: 90, mesaId, zona: zona ?? 'Sin preferencia', notas: notas ?? '',
  //   estado: 'confirmada', numero: `#RG-${Date.now()}` });
  // ────────────────────────────────────────────────────────────────────────

  // Envía email de confirmación (no bloquea aunque falle)
  await enviarConfirmacion(nueva);

  return NextResponse.json({ reserva: nueva }, { status: 201 });
}
