// GET    /api/reservas/:id     — obtiene una reserva
// PATCH  /api/reservas/:id     — actualiza estado o mesa asignada
// DELETE /api/reservas/:id     — elimina una reserva

import { NextRequest, NextResponse } from 'next/server';
import { generarReservasIniciales } from '@/lib/data';
import { enviarCancelacion } from '@/lib/email';
import { EstadoReserva, Reserva } from '@/lib/types';

// ─── Datos en memoria ────────────────────────────────────────────────────────
let _reservas: Reserva[] | null = null;
function getStore() {
  if (!_reservas) _reservas = generarReservasIniciales();
  return _reservas;
}
// ────────────────────────────────────────────────────────────────────────────

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Memoria:
  const reserva = getStore().find(r => r.id === id);
  // DB:
  // import { obtenerReserva } from '@/lib/db/reservas';
  // const reserva = await obtenerReserva(id);

  if (!reserva) {
    return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 });
  }

  return NextResponse.json({ reserva });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  // ── Intercambio DB ──────────────────────────────────────────────────────
  // Memoria:
  const store = getStore();
  const idx = store.findIndex(r => r.id === id);

  if (idx === -1) {
    return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 });
  }

  const actualizada = { ...store[idx], ...body };
  store[idx] = actualizada;

  // DB:
  // import { actualizarEstadoDB, asignarMesaDB } from '@/lib/db/reservas';
  // let actualizada;
  // if (body.estado) actualizada = await actualizarEstadoDB(id, body.estado);
  // if ('mesaId' in body) actualizada = await asignarMesaDB(id, body.mesaId);
  // ────────────────────────────────────────────────────────────────────────

  // Si se cancela, envía email
  if (body.estado === 'cancelada') {
    await enviarCancelacion(actualizada);
  }

  return NextResponse.json({ reserva: actualizada });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Memoria:
  const store = getStore();
  const idx = store.findIndex(r => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Reserva no encontrada' }, { status: 404 });
  }
  store.splice(idx, 1);

  // DB:
  // import { eliminarReserva } from '@/lib/db/reservas';
  // await eliminarReserva(id);

  return NextResponse.json({ ok: true });
}
