import { Mesa, Reserva, EstadoReserva, ZonaMesa } from './types';

export const MESAS: Mesa[] = [
  // Ventana (izquierda arriba)
  { id: 'm1', numero: 1, zona: 'Ventana', capacidad: 2, forma: 'circular', x: 8, y: 12, bloqueada: false },
  { id: 'm2', numero: 2, zona: 'Ventana', capacidad: 2, forma: 'circular', x: 8, y: 25, bloqueada: false },
  { id: 'm3', numero: 3, zona: 'Ventana', capacidad: 4, forma: 'rectangular', x: 8, y: 38, bloqueada: false },
  { id: 'm4', numero: 4, zona: 'Ventana', capacidad: 4, forma: 'rectangular', x: 8, y: 52, bloqueada: false },
  // Centro
  { id: 'm5', numero: 5, zona: 'Centro', capacidad: 4, forma: 'circular', x: 32, y: 20, bloqueada: false },
  { id: 'm6', numero: 6, zona: 'Centro', capacidad: 4, forma: 'circular', x: 50, y: 20, bloqueada: false },
  { id: 'm7', numero: 7, zona: 'Centro', capacidad: 6, forma: 'rectangular', x: 32, y: 45, bloqueada: false },
  { id: 'm8', numero: 8, zona: 'Centro', capacidad: 6, forma: 'rectangular', x: 50, y: 45, bloqueada: false },
  { id: 'm9', numero: 9, zona: 'Centro', capacidad: 8, forma: 'rectangular', x: 41, y: 68, bloqueada: false },
  // Barra (derecha)
  { id: 'm10', numero: 10, zona: 'Barra', capacidad: 2, forma: 'circular', x: 82, y: 15, bloqueada: false },
  { id: 'm11', numero: 11, zona: 'Barra', capacidad: 2, forma: 'circular', x: 82, y: 28, bloqueada: false },
  { id: 'm12', numero: 12, zona: 'Barra', capacidad: 2, forma: 'circular', x: 82, y: 41, bloqueada: false },
  // Interior (abajo centro)
  { id: 'm13', numero: 13, zona: 'Interior', capacidad: 4, forma: 'rectangular', x: 22, y: 80, bloqueada: false },
  { id: 'm14', numero: 14, zona: 'Interior', capacidad: 4, forma: 'rectangular', x: 41, y: 85, bloqueada: false },
  { id: 'm15', numero: 15, zona: 'Interior', capacidad: 6, forma: 'rectangular', x: 60, y: 80, bloqueada: false },
  // Privado
  { id: 'm16', numero: 16, zona: 'Privado', capacidad: 8, forma: 'rectangular', x: 82, y: 65, bloqueada: false },
  { id: 'm17', numero: 17, zona: 'Privado', capacidad: 10, forma: 'rectangular', x: 82, y: 82, bloqueada: false },
  // Terraza
  { id: 'm18', numero: 18, zona: 'Terraza', capacidad: 2, forma: 'circular', x: 18, y: 55, bloqueada: false },
  { id: 'm19', numero: 19, zona: 'Terraza', capacidad: 4, forma: 'circular', x: 18, y: 67, bloqueada: false },
  { id: 'm20', numero: 20, zona: 'Terraza', capacidad: 4, forma: 'rectangular', x: 65, y: 55, bloqueada: false },
];

const NOMBRES = [
  'Ana García', 'Carlos López', 'María Rodríguez', 'José Martínez', 'Laura Fernández',
  'Miguel González', 'Elena Sánchez', 'Pedro Díaz', 'Isabel Moreno', 'Luis Jiménez',
  'Carmen Ruiz', 'Francisco Torres', 'Pilar Ramírez', 'Antonio Flores', 'Rosa Alonso',
  'David Vega', 'Marta Castro', 'Javier Molina', 'Lucia Ortiz', 'Sergio Delgado',
  'Patricia Rubio', 'Alejandro Morales', 'Sonia Herrera', 'Pablo Jiménez', 'Nuria Muñoz',
];

const EMAILS = (nombre: string) =>
  nombre.toLowerCase().replace(' ', '.').replace('á','a').replace('é','e').replace('í','i').replace('ó','o').replace('ú','u') + '@gmail.com';

const TELEFONOS = ['612345678', '623456789', '634567890', '645678901', '656789012', '667890123', '678901234', '689012345', '699123456', '611234567'];

const ZONAS: (ZonaMesa | 'Sin preferencia')[] = ['Ventana', 'Centro', 'Barra', 'Interior', 'Privado', 'Terraza', 'Sin preferencia'];

const HORAS_ALMUERZO = ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30'];
const HORAS_CENA = ['20:00', '20:30', '21:00', '21:30', '22:00', '22:30'];
const TODAS_HORAS = [...HORAS_ALMUERZO, ...HORAS_CENA];

function padNum(n: number) { return n.toString().padStart(3, '0'); }

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

// No reservations on Mondays (day 1)
function isLunes(dateStr: string): boolean {
  return new Date(dateStr + 'T12:00:00').getDay() === 1;
}

function asignarMesa(personas: number, zona: ZonaMesa | 'Sin preferencia', mesasOcupadas: string[]): string | null {
  const candidatas = MESAS.filter(m => {
    if (m.bloqueada) return false;
    if (mesasOcupadas.includes(m.id)) return false;
    if (m.capacidad < personas) return false;
    if (zona !== 'Sin preferencia' && m.zona !== zona) return false;
    return true;
  }).sort((a, b) => a.capacidad - b.capacidad);

  if (candidatas.length > 0) return candidatas[0].id;

  // retry sin restriccion de zona
  if (zona !== 'Sin preferencia') {
    const fallback = MESAS.filter(m => !m.bloqueada && !mesasOcupadas.includes(m.id) && m.capacidad >= personas)
      .sort((a, b) => a.capacidad - b.capacidad);
    return fallback.length > 0 ? fallback[0].id : null;
  }
  return null;
}

export function generarReservasIniciales(): Reserva[] {
  const reservas: Reserva[] = [];
  const hoy = new Date();
  let contador = 1;

  for (let offsetDia = -25; offsetDia <= 30; offsetDia++) {
    const fecha = addDays(hoy, offsetDia);
    const fechaStr = formatDate(fecha);

    if (isLunes(fechaStr)) continue;

    const numReservas = Math.floor(Math.random() * 8) + 3;

    for (let i = 0; i < numReservas; i++) {
      const nombre = randomItem(NOMBRES);
      const hora = randomItem(TODAS_HORAS);
      const personas = randomItem([2, 2, 2, 4, 4, 4, 6, 6, 8]);
      const zona = randomItem(ZONAS);

      const mesasOcupadasEnEstaHora = reservas
        .filter(r => r.fecha === fechaStr && r.hora === hora && r.mesaId)
        .map(r => r.mesaId!);

      const mesaId = asignarMesa(personas, zona, mesasOcupadasEnEstaHora);

      let estado: EstadoReserva;
      if (offsetDia < -3) {
        estado = randomItem(['completada', 'completada', 'completada', 'cancelada', 'no-show'] as EstadoReserva[]);
      } else if (offsetDia < 0) {
        estado = randomItem(['completada', 'completada', 'cancelada'] as EstadoReserva[]);
      } else if (offsetDia === 0) {
        estado = randomItem(['confirmada', 'confirmada', 'confirmada', 'pendiente', 'completada'] as EstadoReserva[]);
      } else {
        estado = randomItem(['confirmada', 'confirmada', 'pendiente'] as EstadoReserva[]);
      }

      const creadaOffset = offsetDia - Math.floor(Math.random() * 5) - 1;
      const creadaEn = addDays(hoy, creadaOffset).toISOString();

      reservas.push({
        id: `r${contador}`,
        numero: `#RG-${padNum(contador)}`,
        nombre,
        email: EMAILS(nombre),
        telefono: randomItem(TELEFONOS),
        fecha: fechaStr,
        hora,
        personas,
        duracion: 90,
        mesaId,
        zona,
        notas: Math.random() > 0.7 ? randomItem(['Cumpleaños', 'Alergia al gluten', 'Silla de bebé', 'Aniversario', 'Mesa junto a la ventana por favor']) : '',
        estado,
        creadaEn,
      });

      contador++;
    }
  }

  return reservas;
}
