'use client';

import { useState, useMemo } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import { estadoMesaEnHora, getEstadoColor, horaAMinutos, minutosAHora } from '@/lib/utils';
import { MESAS } from '@/lib/data';
import { Mesa, Reserva } from '@/lib/types';
import { Lock, Unlock } from 'lucide-react';

export default function MesasPage() {
  const { reservas, mesas, bloquearMesa, asignarMesaReserva } = useReservas();

  const hoy = new Date().toISOString().split('T')[0];

  const [hora, setHora] = useState(() => {
    const ahora = new Date();
    const h = ahora.getHours();
    const m = ahora.getMinutes() >= 30 ? 30 : 0;
    return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}`;
  });
  const [mesaSeleccionada, setMesaSeleccionada] = useState<string | null>(null);
  const [fechaVista, setFechaVista] = useState(hoy);

  const colorMesa: Record<string, string> = {
    libre: '#22C55E',
    reservada: '#D4A853',
    ocupada: '#EF4444',
    'no-disponible': '#57534E',
  };

  const mesaActiva = mesas.find(m => m.id === mesaSeleccionada) ?? MESAS.find(m => m.id === mesaSeleccionada);
  const reservasMesaFecha = reservas.filter(r => r.mesaId === mesaSeleccionada && r.fecha === fechaVista && r.estado !== 'cancelada');
  const reservasSinMesa = reservas.filter(r => !r.mesaId && r.fecha === fechaVista && r.estado !== 'cancelada' && r.estado !== 'no-show');

  const pasos = useMemo(() => {
    const arr: string[] = [];
    for (let m = horaAMinutos('13:00'); m <= horaAMinutos('16:00'); m += 30) arr.push(minutosAHora(m));
    for (let m = horaAMinutos('20:00'); m <= horaAMinutos('23:30'); m += 30) arr.push(minutosAHora(m));
    return arr;
  }, []);

  return (
    <div className="flex gap-5 h-full">
      {/* Mapa principal */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Controles */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 flex flex-wrap gap-4 items-center">
          <div>
            <label className="font-sans text-xs text-stone-500 block mb-1">Fecha</label>
            <input
              type="date"
              value={fechaVista}
              onChange={e => setFechaVista(e.target.value)}
              className="font-sans text-sm bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-stone-300 outline-none focus:border-[#D4A853]"
            />
          </div>
          <div className="flex-1">
            <label className="font-sans text-xs text-stone-500 block mb-1">Hora: <span className="text-[#D4A853]">{hora}</span></label>
            <div className="flex gap-1 flex-wrap">
              {pasos.map(h => (
                <button
                  key={h}
                  onClick={() => setHora(h)}
                  className="font-sans text-[10px] px-2 py-1 rounded transition-colors"
                  style={{
                    background: hora === h ? '#D4A853' : '#292524',
                    color: hora === h ? '#000' : '#78716C',
                  }}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mapa restaurante */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5 flex-1">
          <div
            className="relative w-full rounded-xl overflow-hidden"
            style={{ height: 'calc(100vh - 320px)', minHeight: '400px', background: '#1C1917', border: '2px solid #292524' }}
          >
            {/* Divisorias y zonas */}
            {[
              { label: 'Ventana', x: '3%', y: '4%' },
              { label: 'Centro', x: '34%', y: '4%' },
              { label: 'Barra', x: '77%', y: '4%' },
              { label: 'Interior', x: '30%', y: '74%' },
              { label: 'Privado', x: '76%', y: '57%' },
              { label: 'Terraza', x: '11%', y: '47%' },
            ].map(({ label, x, y }) => (
              <span key={label} className="absolute font-sans text-[10px] uppercase tracking-widest text-stone-700 select-none" style={{ left: x, top: y }}>
                {label}
              </span>
            ))}

            <div className="absolute top-0 bottom-0" style={{ left: '22%', borderLeft: '1px dashed #292524' }} />
            <div className="absolute top-0 bottom-0" style={{ left: '72%', borderLeft: '1px dashed #292524' }} />
            <div className="absolute left-0 right-0" style={{ top: '70%', borderTop: '1px dashed #292524' }} />
            <div className="absolute left-0 right-0" style={{ top: '45%', left: '0', width: '24%', borderTop: '1px dashed #1E1B18' }} />

            {mesas.map(mesa => {
              const estado = estadoMesaEnHora(mesa.id, fechaVista, hora, reservas);
              const color = mesa.bloqueada ? '#57534E' : colorMesa[estado];
              const selec = mesaSeleccionada === mesa.id;
              const size = mesa.forma === 'circular'
                ? { width: '42px', height: '42px', borderRadius: '50%' }
                : { width: '54px', height: '36px', borderRadius: '8px' };

              return (
                <button
                  key={mesa.id}
                  onClick={() => setMesaSeleccionada(selec ? null : mesa.id)}
                  className="absolute flex flex-col items-center justify-center transition-all duration-200 hover:scale-110 font-sans"
                  style={{
                    left: `${mesa.x}%`,
                    top: `${mesa.y}%`,
                    transform: `translate(-50%, -50%) ${selec ? 'scale(1.2)' : 'scale(1)'}`,
                    ...size,
                    background: color + '20',
                    border: `2px solid ${color}`,
                    boxShadow: selec ? `0 0 16px ${color}50` : 'none',
                  }}
                >
                  <span className="text-[10px] font-bold leading-none" style={{ color }}>{mesa.numero}</span>
                  <span className="text-[8px] text-stone-500 leading-none mt-0.5">{mesa.capacidad}p</span>
                </button>
              );
            })}
          </div>

          {/* Leyenda */}
          <div className="flex gap-5 mt-3 flex-wrap">
            {[['libre', '#22C55E'], ['reservada', '#D4A853'], ['ocupada', '#EF4444'], ['bloqueada', '#57534E']].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                <span className="font-sans text-[10px] text-stone-500 capitalize">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panel lateral */}
      <div className="w-64 shrink-0 space-y-4">
        {mesaActiva ? (
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-serif text-lg text-stone-100">Mesa {mesaActiva.numero}</h3>
                <p className="font-sans text-xs text-stone-500">{mesaActiva.zona} · {mesaActiva.capacidad} personas</p>
              </div>
              <button
                onClick={() => bloquearMesa(mesaActiva.id, !mesaActiva.bloqueada)}
                className="p-2 rounded-lg transition-colors"
                style={{
                  background: mesaActiva.bloqueada ? 'rgba(212,168,83,0.1)' : 'rgba(239,68,68,0.1)',
                  color: mesaActiva.bloqueada ? '#D4A853' : '#EF4444',
                }}
                title={mesaActiva.bloqueada ? 'Desbloquear mesa' : 'Bloquear mesa'}
              >
                {mesaActiva.bloqueada ? <Unlock size={16} /> : <Lock size={16} />}
              </button>
            </div>

            <p className="font-sans text-[10px] uppercase tracking-widest text-stone-600 mb-2">Reservas del {fechaVista}</p>
            {reservasMesaFecha.length === 0 ? (
              <p className="font-sans text-xs text-stone-600">Sin reservas</p>
            ) : (
              <div className="space-y-2">
                {[...reservasMesaFecha].sort((a,b) => a.hora.localeCompare(b.hora)).map(r => (
                  <div key={r.id} className="bg-stone-800 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-sans text-xs text-[#D4A853] font-medium">{r.hora}</span>
                      <span className={`font-sans text-[9px] px-1.5 py-0.5 rounded-full border ${getEstadoColor(r.estado)}`}>{r.estado}</span>
                    </div>
                    <p className="font-sans text-xs text-stone-300">{r.nombre}</p>
                    <p className="font-sans text-[10px] text-stone-500">{r.personas} personas</p>
                    {r.notas && <p className="font-sans text-[10px] text-stone-600 mt-1 italic">"{r.notas}"</p>}
                  </div>
                ))}
              </div>
            )}

            {/* Asignar reserva sin mesa */}
            {reservasSinMesa.length > 0 && (
              <div className="mt-4 pt-4 border-t border-stone-800">
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-600 mb-2">Asignar reserva</p>
                <select
                  className="w-full font-sans text-xs bg-[#1C1917] border border-stone-700 rounded-lg px-2 py-2 text-stone-400 outline-none focus:border-[#D4A853]"
                  defaultValue=""
                  onChange={e => {
                    if (e.target.value) {
                      asignarMesaReserva(e.target.value, mesaActiva.id);
                      e.target.value = '';
                    }
                  }}
                >
                  <option value="">Seleccionar reserva...</option>
                  {reservasSinMesa.map(r => (
                    <option key={r.id} value={r.id}>{r.hora} — {r.nombre} ({r.personas}p)</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 text-center">
            <p className="font-sans text-xs text-stone-600">Haz clic en una mesa para ver sus detalles</p>
          </div>
        )}

        {/* Resumen estado mesas */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4">
          <p className="font-sans text-xs uppercase tracking-widest text-stone-600 mb-3">Estado en {hora}</p>
          {['libre', 'reservada', 'ocupada', 'no-disponible'].map(estado => {
            const count = mesas.filter(m => estadoMesaEnHora(m.id, fechaVista, hora, reservas) === estado).length;
            const color = colorMesa[estado];
            return (
              <div key={estado} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="font-sans text-xs text-stone-400 capitalize">{estado.replace('-', ' ')}</span>
                </div>
                <span className="font-sans text-sm font-medium" style={{ color }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
