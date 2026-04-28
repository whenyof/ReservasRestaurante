import { Reserva, Mesa, FranjaHoraria, ZonaMesa } from './types';
import { MESAS } from './data';

export const HORAS_ALMUERZO = ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30'];
export const HORAS_CENA = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'];

export function formatFecha(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatFechaCorta(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export function isLunes(dateStr: string): boolean {
  return new Date(dateStr + 'T12:00:00').getDay() === 1;
}

export function horaAMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

export function minutosAHora(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

export function reservasSolapan(r1: Reserva, r2: Reserva): boolean {
  if (r1.fecha !== r2.fecha) return false;
  const inicio1 = horaAMinutos(r1.hora);
  const fin1 = inicio1 + r1.duracion;
  const inicio2 = horaAMinutos(r2.hora);
  const fin2 = inicio2 + r2.duracion;
  return inicio1 < fin2 && fin1 > inicio2;
}

export function mesasOcupadasEnHora(fecha: string, hora: string, duracion: number, reservas: Reserva[]): string[] {
  const inicioBuscado = horaAMinutos(hora);
  const finBuscado = inicioBuscado + duracion;

  return reservas
    .filter(r => {
      if (!r.mesaId) return false;
      if (r.fecha !== fecha) return false;
      if (r.estado === 'cancelada' || r.estado === 'no-show') return false;
      const inicio = horaAMinutos(r.hora);
      const fin = inicio + r.duracion;
      return inicio < finBuscado && fin > inicioBuscado;
    })
    .map(r => r.mesaId!);
}

export function calcularDisponibilidad(
  fecha: string,
  personas: number,
  reservas: Reserva[]
): FranjaHoraria[] {
  const todasHoras = [...HORAS_ALMUERZO, ...HORAS_CENA];
  const duracion = 90;

  return todasHoras.map(hora => {
    const ocupadas = mesasOcupadasEnHora(fecha, hora, duracion, reservas);
    const disponibles = MESAS.filter(m => {
      if (m.bloqueada) return false;
      if (ocupadas.includes(m.id)) return false;
      if (m.capacidad < personas) return false;
      return true;
    });

    return {
      hora,
      disponible: disponibles.length > 0,
      mesasDisponibles: disponibles.length,
      servicio: HORAS_ALMUERZO.includes(hora) ? 'almuerzo' : 'cena',
    };
  });
}

export function asignarMesaAutomatica(
  personas: number,
  zona: ZonaMesa | 'Sin preferencia',
  fecha: string,
  hora: string,
  duracion: number,
  reservas: Reserva[],
  excluirId?: string
): string | null {
  const ocupadas = mesasOcupadasEnHora(fecha, hora, duracion,
    reservas.filter(r => r.id !== excluirId)
  );

  const candidatas = MESAS.filter(m => {
    if (m.bloqueada) return false;
    if (ocupadas.includes(m.id)) return false;
    if (m.capacidad < personas) return false;
    if (zona !== 'Sin preferencia' && m.zona !== zona) return false;
    return true;
  }).sort((a, b) => a.capacidad - b.capacidad);

  if (candidatas.length > 0) return candidatas[0].id;

  if (zona !== 'Sin preferencia') {
    const fallback = MESAS.filter(m =>
      !m.bloqueada && !ocupadas.includes(m.id) && m.capacidad >= personas
    ).sort((a, b) => a.capacidad - b.capacidad);
    return fallback.length > 0 ? fallback[0].id : null;
  }

  return null;
}

export function estadoMesaEnHora(
  mesaId: string,
  fecha: string,
  hora: string,
  reservas: Reserva[]
): 'libre' | 'reservada' | 'ocupada' | 'no-disponible' {
  const mesa = MESAS.find(m => m.id === mesaId);
  if (!mesa || mesa.bloqueada) return 'no-disponible';

  const ahora = new Date();
  const horaActual = `${ahora.getHours().toString().padStart(2, '0')}:${ahora.getMinutes().toString().padStart(2, '0')}`;
  const fechaHoy = ahora.toISOString().split('T')[0];

  const reservaEnHora = reservas.find(r => {
    if (r.mesaId !== mesaId) return false;
    if (r.fecha !== fecha) return false;
    if (r.estado === 'cancelada' || r.estado === 'no-show') return false;
    const inicio = horaAMinutos(r.hora);
    const fin = inicio + r.duracion;
    const hQuery = horaAMinutos(hora);
    return hQuery >= inicio && hQuery < fin;
  });

  if (!reservaEnHora) return 'libre';

  if (fecha === fechaHoy) {
    const inicioR = horaAMinutos(reservaEnHora.hora);
    const finR = inicioR + reservaEnHora.duracion;
    const hActual = horaAMinutos(horaActual);
    if (hActual >= inicioR && hActual < finR) return 'ocupada';
  }

  return 'reservada';
}

export function generarIdReserva(reservas: Reserva[]): { id: string; numero: string } {
  const siguiente = reservas.length + 1;
  return {
    id: `r${Date.now()}`,
    numero: `#RG-${siguiente.toString().padStart(3, '0')}`,
  };
}

export function validarEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validarTelefono(tel: string): boolean {
  return /^[6789]\d{8}$/.test(tel.replace(/\s/g, ''));
}

export function getEstadoColor(estado: string): string {
  switch (estado) {
    case 'pendiente': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'confirmada': return 'bg-green-500/20 text-green-400 border-green-500/30';
    case 'completada': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    case 'cancelada': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'no-show': return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
    default: return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
  }
}

export function getMesaById(id: string): Mesa | undefined {
  return MESAS.find(m => m.id === id);
}
