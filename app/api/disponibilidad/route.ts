// GET /api/disponibilidad?fecha=YYYY-MM-DD&personas=N
//
// Devuelve las franjas horarias disponibles para la fecha y número de personas dados.
// El formulario /reservar llama a este endpoint — actualmente usa el context en el cliente,
// pero si activas la DB, este endpoint puede servirlo directamente.

import { NextRequest, NextResponse } from 'next/server';
import { calcularDisponibilidad, isLunes } from '@/lib/utils';
import { generarReservasIniciales } from '@/lib/data';

// ─── Datos en memoria (estado actual) ───────────────────────────────────────
// Cuando actives la base de datos, reemplaza esta función por:
//
//   import { listarReservas } from '@/lib/db/reservas';
//   const reservas = await listarReservas({ fecha });
//
let _cache: ReturnType<typeof generarReservasIniciales> | null = null;
function getReservasMemoria() {
  if (!_cache) _cache = generarReservasIniciales();
  return _cache;
}
// ────────────────────────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fecha = searchParams.get('fecha');
  const personas = Number(searchParams.get('personas'));

  if (!fecha || !personas || isNaN(personas)) {
    return NextResponse.json(
      { error: 'Se requieren los parámetros fecha (YYYY-MM-DD) y personas (número)' },
      { status: 400 }
    );
  }

  if (isLunes(fecha)) {
    return NextResponse.json({ disponibilidad: [], cerrado: true });
  }

  // ── Intercambio DB ────────────────────────────────────────────────────────
  // Memoria (ahora):
  const reservas = getReservasMemoria();
  // DB (cuando esté configurada — descomenta y elimina las dos líneas anteriores):
  // import { listarReservas } from '@/lib/db/reservas';
  // const reservas = await listarReservas({ fecha });
  // ─────────────────────────────────────────────────────────────────────────

  const disponibilidad = calcularDisponibilidad(fecha, personas, reservas);

  return NextResponse.json({ disponibilidad, cerrado: false });
}
