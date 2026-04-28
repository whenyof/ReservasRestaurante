export type EstadoReserva = 'pendiente' | 'confirmada' | 'completada' | 'cancelada' | 'no-show';

export type ZonaMesa = 'Ventana' | 'Centro' | 'Barra' | 'Interior' | 'Privado' | 'Terraza';

export type FormaMesa = 'circular' | 'rectangular';

export interface Mesa {
  id: string;
  numero: number;
  zona: ZonaMesa;
  capacidad: number;
  forma: FormaMesa;
  x: number; // posición % en mapa
  y: number; // posición % en mapa
  bloqueada: boolean;
}

export interface Reserva {
  id: string;
  numero: string; // #RG-001
  nombre: string;
  email: string;
  telefono: string;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:MM
  personas: number;
  duracion: number; // minutos
  mesaId: string | null;
  zona: ZonaMesa | 'Sin preferencia';
  notas: string;
  estado: EstadoReserva;
  creadaEn: string; // ISO string
}

export interface FranjaHoraria {
  hora: string;
  disponible: boolean;
  mesasDisponibles: number;
  servicio: 'almuerzo' | 'cena';
}

export interface DatosFormulario {
  fecha: string;
  personas: number;
  hora: string;
  nombre: string;
  email: string;
  telefono: string;
  zona: ZonaMesa | 'Sin preferencia';
  notas: string;
  aceptaPolitica: boolean;
}
