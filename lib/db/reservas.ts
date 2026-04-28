// Funciones CRUD de reservas para cuando la base de datos esté activa.
// Las rutas API llaman a estas funciones en lugar de al context de React.

import { getDb } from './client';
import { Reserva, EstadoReserva } from '@/lib/types';

// Convierte el objeto de Prisma al tipo Reserva de la app
function mapear(r: Record<string, unknown>): Reserva {
  return {
    id: r.id as string,
    numero: r.numero as string,
    nombre: r.nombre as string,
    email: r.email as string,
    telefono: r.telefono as string,
    fecha: r.fecha as string,
    hora: r.hora as string,
    personas: r.personas as number,
    duracion: r.duracion as number,
    mesaId: r.mesaId as string | null,
    zona: r.zona as Reserva['zona'],
    notas: r.notas as string,
    estado: r.estado as EstadoReserva,
    creadaEn: (r.creadaEn as Date).toISOString(),
  };
}

export async function listarReservas(filtros?: {
  fecha?: string;
  estado?: EstadoReserva;
}): Promise<Reserva[]> {
  const db = await getDb();
  const where: Record<string, unknown> = {};
  if (filtros?.fecha) where.fecha = filtros.fecha;
  if (filtros?.estado) where.estado = filtros.estado;

  const rows = await db.reserva.findMany({
    where,
    orderBy: [{ fecha: 'asc' }, { hora: 'asc' }],
  });

  return rows.map(mapear);
}

export async function obtenerReserva(id: string): Promise<Reserva | null> {
  const db = await getDb();
  const row = await db.reserva.findUnique({ where: { id } });
  return row ? mapear(row) : null;
}

export async function crearReservaDB(datos: Omit<Reserva, 'id' | 'creadaEn'>): Promise<Reserva> {
  const db = await getDb();
  const row = await db.reserva.create({ data: { ...datos } });
  return mapear(row);
}

export async function actualizarEstadoDB(id: string, estado: EstadoReserva): Promise<Reserva> {
  const db = await getDb();
  const row = await db.reserva.update({ where: { id }, data: { estado } });
  return mapear(row);
}

export async function asignarMesaDB(id: string, mesaId: string | null): Promise<Reserva> {
  const db = await getDb();
  const row = await db.reserva.update({ where: { id }, data: { mesaId } });
  return mapear(row);
}

export async function eliminarReserva(id: string): Promise<void> {
  const db = await getDb();
  await db.reserva.delete({ where: { id } });
}
