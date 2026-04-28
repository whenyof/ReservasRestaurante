'use client';

import { useMemo, useState } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import { getEstadoColor, getMesaById, estadoMesaEnHora } from '@/lib/utils';
import { MESAS } from '@/lib/data';
import { EstadoReserva, Reserva } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import { Check, X, Clock, Users, Building2, AlertCircle } from 'lucide-react';

function KpiCard({ titulo, valor, subtitulo, color = '#D4A853' }: { titulo: string; valor: string | number; subtitulo?: string; color?: string }) {
  return (
    <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
      <p className="font-sans text-xs uppercase tracking-widest text-stone-500 mb-2">{titulo}</p>
      <p className="font-serif text-3xl" style={{ color }}>{valor}</p>
      {subtitulo && <p className="font-sans text-xs text-stone-500 mt-1">{subtitulo}</p>}
    </div>
  );
}

function MapaMesas({ reservas }: { reservas: Reserva[] }) {
  const [horaSelector, setHoraSelector] = useState(() => {
    const ahora = new Date();
    const h = ahora.getHours();
    const m = ahora.getMinutes() >= 30 ? 30 : 0;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`;
  });
  const [mesaSeleccionada, setMesaSeleccionada] = useState<string | null>(null);

  const hoy = new Date().toISOString().split('T')[0];

  const colorMesa: Record<string, string> = {
    libre: '#22C55E',
    reservada: '#D4A853',
    ocupada: '#EF4444',
    'no-disponible': '#57534E',
  };

  const mesaActiva = MESAS.find(m => m.id === mesaSeleccionada);
  const reservasMesaHoy = reservas.filter(r => r.mesaId === mesaSeleccionada && r.fecha === hoy && r.estado !== 'cancelada');

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-sans text-sm font-medium text-stone-300">Mapa de mesas</h3>
        <div className="flex items-center gap-2">
          <span className="font-sans text-xs text-stone-500">Hora:</span>
          <input
            type="time"
            value={horaSelector}
            onChange={e => setHoraSelector(e.target.value)}
            className="font-sans text-xs bg-stone-800 border border-stone-700 rounded px-2 py-1 text-stone-300 outline-none focus:border-[#D4A853]"
          />
        </div>
      </div>

      <div className="flex gap-4">
        {/* Mapa */}
        <div
          className="flex-1 relative rounded-xl overflow-hidden"
          style={{ height: '360px', background: '#1C1917', border: '2px solid #292524' }}
        >
          {/* Zonas labels */}
          {[
            { label: 'Ventana', x: '4%', y: '5%' },
            { label: 'Centro', x: '35%', y: '5%' },
            { label: 'Barra', x: '78%', y: '5%' },
            { label: 'Interior', x: '32%', y: '75%' },
            { label: 'Privado', x: '76%', y: '58%' },
            { label: 'Terraza', x: '12%', y: '48%' },
          ].map(({ label, x, y }) => (
            <span key={label} className="absolute font-sans text-[9px] uppercase tracking-widest text-stone-700" style={{ left: x, top: y }}>
              {label}
            </span>
          ))}

          {/* Líneas divisorias */}
          <div className="absolute top-0 bottom-0" style={{ left: '22%', borderLeft: '1px dashed #292524' }} />
          <div className="absolute top-0 bottom-0" style={{ left: '72%', borderLeft: '1px dashed #292524' }} />
          <div className="absolute left-0 right-0" style={{ top: '70%', borderTop: '1px dashed #292524' }} />

          {MESAS.map(mesa => {
            const estado = estadoMesaEnHora(mesa.id, hoy, horaSelector, reservas);
            const color = colorMesa[estado];
            const seleccionada = mesaSeleccionada === mesa.id;

            return (
              <button
                key={mesa.id}
                onClick={() => setMesaSeleccionada(seleccionada ? null : mesa.id)}
                className="absolute flex flex-col items-center justify-center transition-all duration-200 hover:scale-110 font-sans"
                style={{
                  left: `${mesa.x}%`,
                  top: `${mesa.y}%`,
                  transform: `translate(-50%, -50%) ${seleccionada ? 'scale(1.15)' : 'scale(1)'}`,
                  width: mesa.forma === 'circular' ? '36px' : '46px',
                  height: mesa.forma === 'circular' ? '36px' : '30px',
                  borderRadius: mesa.forma === 'circular' ? '50%' : '6px',
                  background: color + '25',
                  border: `2px solid ${color}`,
                  boxShadow: seleccionada ? `0 0 12px ${color}60` : 'none',
                }}
              >
                <span className="text-[9px] font-bold" style={{ color }}>{mesa.numero}</span>
                <span className="text-[7px] text-stone-500">{mesa.capacidad}p</span>
              </button>
            );
          })}
        </div>

        {/* Panel lateral mesa */}
        {mesaActiva && (
          <div className="w-52 bg-stone-800/50 rounded-xl p-4 shrink-0">
            <h4 className="font-sans text-sm font-medium text-stone-200 mb-1">Mesa {mesaActiva.numero}</h4>
            <p className="font-sans text-xs text-stone-500 mb-3">{mesaActiva.zona} · {mesaActiva.capacidad} personas</p>

            {reservasMesaHoy.length === 0 ? (
              <p className="font-sans text-xs text-stone-600">Sin reservas hoy</p>
            ) : (
              <div className="space-y-2">
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-600 mb-1">Hoy</p>
                {reservasMesaHoy.sort((a,b) => a.hora.localeCompare(b.hora)).map(r => (
                  <div key={r.id} className="bg-stone-800 rounded-lg p-2">
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-xs text-[#D4A853]">{r.hora}</span>
                      <span className={`font-sans text-[9px] px-1.5 py-0.5 rounded-full border ${getEstadoColor(r.estado)}`}>{r.estado}</span>
                    </div>
                    <p className="font-sans text-xs text-stone-300 mt-0.5">{r.nombre}</p>
                    <p className="font-sans text-[10px] text-stone-500">{r.personas} personas</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Leyenda */}
      <div className="flex gap-4 mt-3 flex-wrap">
        {[['libre', '#22C55E'], ['reservada', '#D4A853'], ['ocupada', '#EF4444'], ['no-disponible', '#57534E']].map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: color }} />
            <span className="font-sans text-[10px] text-stone-500 capitalize">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { reservas, actualizarEstado } = useReservas();
  const [reservaModal, setReservaModal] = useState<Reserva | null>(null);

  const hoy = new Date().toISOString().split('T')[0];
  const manana = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const reservasHoy = useMemo(() => reservas.filter(r => r.fecha === hoy), [reservas, hoy]);
  const reservasManana = useMemo(() => reservas.filter(r => r.fecha === manana), [reservas, manana]);
  const pendientes = reservasHoy.filter(r => r.estado === 'pendiente').length;
  const totalPersonasHoy = reservasHoy.reduce((s, r) => s + r.personas, 0);
  const ocupacion = Math.round((reservasHoy.filter(r => r.estado !== 'cancelada' && r.estado !== 'no-show').length / Math.max(1, MESAS.length * 2)) * 100);

  const reservasHoyOrdenadas = useMemo(() =>
    [...reservasHoy].sort((a, b) => a.hora.localeCompare(b.hora)),
    [reservasHoy]
  );

  function acciones(r: Reserva) {
    return (
      <div className="flex gap-1">
        {r.estado === 'pendiente' && (
          <button onClick={() => actualizarEstado(r.id, 'confirmada')} className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors" title="Confirmar">
            <Check size={13} />
          </button>
        )}
        {(r.estado === 'pendiente' || r.estado === 'confirmada') && (
          <button onClick={() => actualizarEstado(r.id, 'completada')} className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors" title="Completada">
            <Clock size={13} />
          </button>
        )}
        {r.estado !== 'cancelada' && (
          <button onClick={() => actualizarEstado(r.id, 'cancelada')} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors" title="Cancelar">
            <X size={13} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard titulo="Reservas hoy" valor={reservasHoy.length} subtitulo={`${reservasManana.length} mañana`} />
        <KpiCard titulo="Comensales hoy" valor={totalPersonasHoy} subtitulo="personas confirmadas" color="#22C55E" />
        <KpiCard titulo="Ocupación media" valor={`${ocupacion}%`} subtitulo="de mesas ocupadas" color="#3B82F6" />
        <KpiCard titulo="Pendientes" valor={pendientes} subtitulo="requieren confirmación" color={pendientes > 0 ? '#F59E0B' : '#D4A853'} />
      </div>

      {/* Mapa mesas */}
      <MapaMesas reservas={reservas} />

      {/* Reservas hoy */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
        <h3 className="font-sans text-sm font-medium text-stone-300 mb-4">Reservas de hoy</h3>
        {reservasHoyOrdenadas.length === 0 ? (
          <p className="font-sans text-sm text-stone-600 text-center py-8">No hay reservas para hoy</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-800">
                  {['Hora', 'Nombre', 'Personas', 'Mesa', 'Estado', 'Notas', 'Acciones'].map(h => (
                    <th key={h} className="font-sans text-[10px] uppercase tracking-widest text-stone-600 text-left pb-3 pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reservasHoyOrdenadas.map(r => {
                  const mesa = r.mesaId ? getMesaById(r.mesaId) : null;
                  return (
                    <tr
                      key={r.id}
                      className="border-b border-stone-800/50 hover:bg-stone-800/30 transition-colors cursor-pointer"
                      onClick={() => setReservaModal(r)}
                    >
                      <td className="py-3 pr-4 font-sans text-sm text-[#D4A853]">{r.hora}</td>
                      <td className="py-3 pr-4 font-sans text-sm text-stone-200">{r.nombre}</td>
                      <td className="py-3 pr-4 font-sans text-sm text-stone-400">{r.personas}</td>
                      <td className="py-3 pr-4 font-sans text-xs text-stone-500">{mesa ? `M${mesa.numero}` : '—'}</td>
                      <td className="py-3 pr-4">
                        <span className={`font-sans text-[10px] px-2 py-0.5 rounded-full border ${getEstadoColor(r.estado)}`}>{r.estado}</span>
                      </td>
                      <td className="py-3 pr-4 font-sans text-xs text-stone-500 max-w-[120px] truncate">{r.notas || '—'}</td>
                      <td className="py-3" onClick={e => e.stopPropagation()}>{acciones(r)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mañana */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-sans text-sm font-medium text-stone-300">Reservas de mañana</h3>
          <span className="font-sans text-xs px-2 py-0.5 rounded-full bg-stone-800 text-stone-400">{reservasManana.length} reservas</span>
        </div>
        {reservasManana.length === 0 ? (
          <p className="font-sans text-sm text-stone-600">Sin reservas para mañana</p>
        ) : (
          <div className="space-y-2">
            {[...reservasManana].sort((a,b) => a.hora.localeCompare(b.hora)).map(r => (
              <div key={r.id} className="flex items-center gap-4 py-2 border-b border-stone-800/40 last:border-0">
                <span className="font-sans text-sm text-[#D4A853] w-12 shrink-0">{r.hora}</span>
                <span className="font-sans text-sm text-stone-300">{r.nombre}</span>
                <span className="font-sans text-xs text-stone-500">{r.personas} personas</span>
                <span className={`font-sans text-[10px] px-2 py-0.5 rounded-full border ml-auto ${getEstadoColor(r.estado)}`}>{r.estado}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal detalle reserva */}
      {reservaModal && (
        <Modal open={!!reservaModal} onClose={() => setReservaModal(null)} titulo={`Reserva ${reservaModal.numero}`}>
          <div className="space-y-3">
            {[
              ['Nombre', reservaModal.nombre],
              ['Email', reservaModal.email],
              ['Teléfono', reservaModal.telefono],
              ['Fecha', reservaModal.fecha],
              ['Hora', reservaModal.hora],
              ['Personas', reservaModal.personas.toString()],
              ['Zona', reservaModal.zona],
              ['Notas', reservaModal.notas || '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <span className="font-sans text-xs text-stone-500 w-20 shrink-0">{k}</span>
                <span className="font-sans text-sm text-stone-200">{v}</span>
              </div>
            ))}
            <div className="flex gap-2 mt-4 pt-4 border-t border-stone-800">
              {reservaModal.estado === 'pendiente' && (
                <button onClick={() => { actualizarEstado(reservaModal.id, 'confirmada'); setReservaModal(null); }}
                  className="flex-1 py-2 rounded-lg font-sans text-xs bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors">
                  Confirmar
                </button>
              )}
              {reservaModal.estado !== 'cancelada' && (
                <button onClick={() => { actualizarEstado(reservaModal.id, 'cancelada'); setReservaModal(null); }}
                  className="flex-1 py-2 rounded-lg font-sans text-xs bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors">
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
