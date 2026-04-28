'use client';

import { useState, useMemo } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import { horaAMinutos, getMesaById } from '@/lib/utils';
import { Reserva } from '@/lib/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Modal from '@/components/ui/Modal';

const HORAS_INICIO = 13;
const HORAS_FIN = 24;
const SLOT_HEIGHT = 48; // px por 30min

function getInicioSemana(date: Date): Date {
  const d = new Date(date);
  const dia = d.getDay();
  const diff = dia === 0 ? -6 : 1 - dia;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

const getColorReserva = (estado: string) => {
  switch (estado) {
    case 'confirmada': return { bg: 'rgba(34,197,94,0.12)', border: '#22C55E', text: '#22C55E' };
    case 'pendiente': return { bg: 'rgba(245,158,11,0.12)', border: '#F59E0B', text: '#F59E0B' };
    case 'completada': return { bg: 'rgba(59,130,246,0.12)', border: '#3B82F6', text: '#3B82F6' };
    case 'cancelada': return { bg: 'rgba(87,83,78,0.12)', border: '#57534E', text: '#57534E' };
    default: return { bg: 'rgba(87,83,78,0.12)', border: '#57534E', text: '#57534E' };
  }
};

export default function CalendarioPage() {
  const { reservas, actualizarEstado } = useReservas();

  const [semanaBase, setSemanaBase] = useState(() => getInicioSemana(new Date()));
  const [reservaModal, setReservaModal] = useState<Reserva | null>(null);

  const diasSemana = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => addDays(semanaBase, i)),
    [semanaBase]
  );

  const hoyStr = new Date().toISOString().split('T')[0];

  const totalSlots = (HORAS_FIN - HORAS_INICIO) * 2;
  const horas = Array.from({ length: HORAS_FIN - HORAS_INICIO }, (_, i) => HORAS_INICIO + i);

  function posicionReserva(hora: string, duracion: number) {
    const mins = horaAMinutos(hora) - HORAS_INICIO * 60;
    const top = (mins / 30) * SLOT_HEIGHT;
    const height = (duracion / 30) * SLOT_HEIGHT;
    return { top, height };
  }

  function horaActualPx(): number | null {
    const ahora = new Date();
    const mins = ahora.getHours() * 60 + ahora.getMinutes() - HORAS_INICIO * 60;
    if (mins < 0 || mins > (HORAS_FIN - HORAS_INICIO) * 60) return null;
    return (mins / 30) * SLOT_HEIGHT;
  }

  function tituloSemana() {
    const inicio = diasSemana[0];
    const fin = diasSemana[6];
    const meses = inicio.getMonth() === fin.getMonth()
      ? `${inicio.toLocaleDateString('es-ES', { day: 'numeric' })} — ${fin.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}`
      : `${inicio.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} — ${fin.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    return meses;
  }

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Cabecera */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSemanaBase(d => addDays(d, -7))}
            className="p-2 rounded-lg border border-stone-700 text-stone-400 hover:text-stone-200 hover:border-stone-600 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => setSemanaBase(getInicioSemana(new Date()))}
            className="font-sans text-xs px-3 py-1.5 rounded-lg border border-stone-700 text-stone-400 hover:text-stone-200 transition-colors"
          >
            Esta semana
          </button>
          <button
            onClick={() => setSemanaBase(d => addDays(d, 7))}
            className="p-2 rounded-lg border border-stone-700 text-stone-400 hover:text-stone-200 hover:border-stone-600 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <h2 className="font-sans text-sm text-stone-400 capitalize">{tituloSemana()}</h2>
      </div>

      {/* Calendario */}
      <div className="flex-1 bg-stone-900 border border-stone-800 rounded-xl overflow-auto">
        <div className="flex min-w-[700px]">
          {/* Columna horas */}
          <div className="w-14 shrink-0 border-r border-stone-800">
            {/* Cabecera vacía */}
            <div className="h-12 border-b border-stone-800" />
            {horas.map(h => (
              <div key={h} className="relative" style={{ height: SLOT_HEIGHT * 2 }}>
                <span className="absolute -top-2.5 right-2 font-sans text-[10px] text-stone-600">
                  {h.toString().padStart(2, '0')}:00
                </span>
              </div>
            ))}
          </div>

          {/* Días */}
          {diasSemana.map((dia, idx) => {
            const fechaStr = formatDate(dia);
            const esLunes = dia.getDay() === 1;
            const esHoy = fechaStr === hoyStr;
            const diaLabel = dia.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });

            const reservasDia = reservas.filter(r =>
              r.fecha === fechaStr &&
              r.estado !== 'cancelada' &&
              r.estado !== 'no-show'
            );

            const lineaActual = esHoy ? horaActualPx() : null;

            return (
              <div
                key={idx}
                className="flex-1 border-r border-stone-800 last:border-r-0 min-w-[90px]"
              >
                {/* Cabecera día */}
                <div
                  className="h-12 flex flex-col items-center justify-center border-b border-stone-800 sticky top-0 z-10"
                  style={{
                    background: esHoy ? 'rgba(212,168,83,0.06)' : esLunes ? 'rgba(239,68,68,0.04)' : '#0F0E0C',
                  }}
                >
                  <span className="font-sans text-[10px] capitalize" style={{ color: esHoy ? '#D4A853' : '#78716C' }}>
                    {diaLabel}
                  </span>
                  {esLunes && (
                    <span className="font-sans text-[9px] text-red-500">Cerrado</span>
                  )}
                </div>

                {/* Grid slots */}
                <div className="relative" style={{ height: totalSlots * SLOT_HEIGHT }}>
                  {/* Líneas de hora */}
                  {Array.from({ length: totalSlots }, (_, i) => (
                    <div
                      key={i}
                      className="absolute left-0 right-0"
                      style={{
                        top: i * SLOT_HEIGHT,
                        height: SLOT_HEIGHT,
                        borderBottom: i % 2 === 1 ? '1px solid #292524' : '1px solid #1C1917',
                        background: esLunes ? 'rgba(239,68,68,0.03)' : esHoy ? 'rgba(212,168,83,0.02)' : 'transparent',
                      }}
                    />
                  ))}

                  {/* Línea actual */}
                  {lineaActual !== null && (
                    <div
                      className="absolute left-0 right-0 z-20 pointer-events-none"
                      style={{ top: lineaActual }}
                    >
                      <div className="h-px bg-red-500 relative">
                        <div className="absolute -left-1 -top-1.5 w-3 h-3 rounded-full bg-red-500" />
                      </div>
                    </div>
                  )}

                  {/* Reservas */}
                  {!esLunes && reservasDia.map(r => {
                    const { top, height } = posicionReserva(r.hora, r.duracion);
                    const colors = getColorReserva(r.estado);
                    const mesa = r.mesaId ? getMesaById(r.mesaId) : null;

                    return (
                      <button
                        key={r.id}
                        className="absolute left-0.5 right-0.5 rounded-lg overflow-hidden text-left transition-all hover:brightness-110"
                        style={{
                          top,
                          height: Math.max(height - 2, 20),
                          background: colors.bg,
                          border: `1px solid ${colors.border}40`,
                          borderLeft: `3px solid ${colors.border}`,
                        }}
                        onClick={() => setReservaModal(r)}
                      >
                        <div className="px-1.5 py-1">
                          <p className="font-sans text-[10px] font-medium leading-tight truncate" style={{ color: colors.text }}>
                            {r.hora} · {r.personas}p
                          </p>
                          {height > 40 && (
                            <p className="font-sans text-[9px] leading-tight truncate text-stone-400 mt-0.5">
                              {r.nombre}
                            </p>
                          )}
                          {height > 55 && mesa && (
                            <p className="font-sans text-[8px] text-stone-600 leading-tight">M{mesa.numero}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {reservaModal && (
        <Modal open={!!reservaModal} onClose={() => setReservaModal(null)} titulo={`${reservaModal.numero} — ${reservaModal.nombre}`} ancho="max-w-sm">
          <div className="space-y-3">
            {([
              ['Fecha', reservaModal.fecha],
              ['Hora', reservaModal.hora],
              ['Personas', reservaModal.personas.toString()],
              ['Email', reservaModal.email],
              ['Teléfono', reservaModal.telefono],
              ['Zona', reservaModal.zona],
              ['Notas', reservaModal.notas || '—'],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <span className="font-sans text-xs text-stone-500 w-20 shrink-0">{k}</span>
                <span className="font-sans text-sm text-stone-200">{v}</span>
              </div>
            ))}
            <div className="flex gap-2 mt-4 pt-4 border-t border-stone-800">
              {reservaModal.estado === 'pendiente' && (
                <button onClick={() => { actualizarEstado(reservaModal.id, 'confirmada'); setReservaModal(null); }}
                  className="flex-1 py-2 rounded-lg font-sans text-xs bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20">
                  Confirmar
                </button>
              )}
              {reservaModal.estado !== 'cancelada' && (
                <button onClick={() => { actualizarEstado(reservaModal.id, 'cancelada'); setReservaModal(null); }}
                  className="flex-1 py-2 rounded-lg font-sans text-xs bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20">
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
