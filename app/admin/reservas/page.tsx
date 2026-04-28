'use client';

import { useState, useMemo } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import { getEstadoColor, getMesaById, formatFechaCorta } from '@/lib/utils';
import { EstadoReserva, Reserva, ZonaMesa } from '@/lib/types';
import { Search, X, ChevronLeft, ChevronRight, Check, Clock } from 'lucide-react';
import Modal from '@/components/ui/Modal';

type FiltroFecha = 'todas' | 'hoy' | 'manana' | 'semana' | 'mes';

const ESTADOS: (EstadoReserva | 'todas')[] = ['todas', 'pendiente', 'confirmada', 'completada', 'cancelada', 'no-show'];
const ZONAS: (ZonaMesa | 'Sin preferencia' | 'todas')[] = ['todas', 'Ventana', 'Centro', 'Barra', 'Interior', 'Privado', 'Terraza'];

const POR_PAGINA = 10;

export default function ReservasPage() {
  const { reservas, actualizarEstado } = useReservas();

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<EstadoReserva | 'todas'>('todas');
  const [filtroFecha, setFiltroFecha] = useState<FiltroFecha>('todas');
  const [filtroZona, setFiltroZona] = useState<ZonaMesa | 'Sin preferencia' | 'todas'>('todas');
  const [pagina, setPagina] = useState(1);
  const [reservaModal, setReservaModal] = useState<Reserva | null>(null);

  const hoy = new Date();
  const hoyStr = hoy.toISOString().split('T')[0];
  const mananaStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const filtradas = useMemo(() => {
    let resultado = [...reservas];

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      resultado = resultado.filter(r =>
        r.nombre.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.telefono.includes(q) ||
        r.numero.toLowerCase().includes(q)
      );
    }

    if (filtroEstado !== 'todas') {
      resultado = resultado.filter(r => r.estado === filtroEstado);
    }

    if (filtroZona !== 'todas') {
      resultado = resultado.filter(r => r.zona === filtroZona);
    }

    if (filtroFecha === 'hoy') {
      resultado = resultado.filter(r => r.fecha === hoyStr);
    } else if (filtroFecha === 'manana') {
      resultado = resultado.filter(r => r.fecha === mananaStr);
    } else if (filtroFecha === 'semana') {
      const fin = new Date(hoy);
      fin.setDate(fin.getDate() + 7);
      resultado = resultado.filter(r => r.fecha >= hoyStr && r.fecha <= fin.toISOString().split('T')[0]);
    } else if (filtroFecha === 'mes') {
      const fin = new Date(hoy);
      fin.setMonth(fin.getMonth() + 1);
      resultado = resultado.filter(r => r.fecha >= hoyStr && r.fecha <= fin.toISOString().split('T')[0]);
    }

    return resultado.sort((a, b) => {
      if (a.fecha !== b.fecha) return b.fecha.localeCompare(a.fecha);
      return a.hora.localeCompare(b.hora);
    });
  }, [reservas, busqueda, filtroEstado, filtroFecha, filtroZona, hoyStr, mananaStr, hoy]);

  const totalPaginas = Math.ceil(filtradas.length / POR_PAGINA);
  const paginadas = filtradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  function limpiarFiltros() {
    setBusqueda('');
    setFiltroEstado('todas');
    setFiltroFecha('todas');
    setFiltroZona('todas');
    setPagina(1);
  }

  function handleFiltro<T>(setter: (v: T) => void) {
    return (v: T) => { setter(v); setPagina(1); };
  }

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 bg-stone-800 rounded-lg px-3 py-2 flex-1 min-w-[200px] max-w-xs">
            <Search size={14} className="text-stone-500 shrink-0" />
            <input
              type="text"
              value={busqueda}
              onChange={e => { setBusqueda(e.target.value); setPagina(1); }}
              placeholder="Buscar por nombre, email, teléfono..."
              className="bg-transparent font-sans text-sm text-stone-200 placeholder-stone-600 outline-none flex-1"
            />
            {busqueda && <button onClick={() => setBusqueda('')}><X size={12} className="text-stone-500 hover:text-stone-300" /></button>}
          </div>

          {/* Filtro fecha */}
          <div className="flex gap-1 flex-wrap">
            {(['todas', 'hoy', 'manana', 'semana', 'mes'] as FiltroFecha[]).map(f => (
              <button
                key={f}
                onClick={() => handleFiltro(setFiltroFecha)(f)}
                className="font-sans text-xs px-3 py-1.5 rounded-lg transition-colors"
                style={{
                  background: filtroFecha === f ? '#D4A853' : '#292524',
                  color: filtroFecha === f ? '#000' : '#A8A29E',
                }}
              >
                {f === 'todas' ? 'Todas las fechas' : f === 'manana' ? 'Mañana' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <button onClick={limpiarFiltros} className="font-sans text-xs text-stone-500 hover:text-stone-300 px-2 transition-colors">
            Limpiar
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Estado pills */}
          {ESTADOS.map(e => (
            <button
              key={e}
              onClick={() => handleFiltro(setFiltroEstado)(e)}
              className="font-sans text-xs px-3 py-1 rounded-full border transition-all"
              style={filtroEstado === e
                ? { background: '#D4A853', color: '#000', borderColor: '#D4A853' }
                : { background: 'transparent', color: '#78716C', borderColor: '#44403C' }
              }
            >
              {e === 'todas' ? 'Todas' : e.charAt(0).toUpperCase() + e.slice(1)}
            </button>
          ))}

          <select
            value={filtroZona}
            onChange={e => handleFiltro(setFiltroZona)(e.target.value as typeof filtroZona)}
            className="font-sans text-xs bg-[#1C1917] border border-stone-700 rounded-lg px-3 py-1 text-stone-400 outline-none focus:border-[#D4A853]"
          >
            {ZONAS.map(z => <option key={z} value={z}>{z === 'todas' ? 'Todas las zonas' : z}</option>)}
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-stone-800 flex items-center justify-between">
          <p className="font-sans text-xs text-stone-500">
            Mostrando <span className="text-stone-300">{filtradas.length === 0 ? 0 : (pagina - 1) * POR_PAGINA + 1}–{Math.min(pagina * POR_PAGINA, filtradas.length)}</span> de <span className="text-stone-300">{filtradas.length}</span> reservas
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-stone-800">
                {['ID', 'Fecha', 'Hora', 'Nombre', 'Teléfono', 'Pers.', 'Mesa', 'Zona', 'Estado', 'Acciones'].map(h => (
                  <th key={h} className="font-sans text-[10px] uppercase tracking-widest text-stone-600 text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginadas.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center font-sans text-sm text-stone-600 py-12">
                    No se encontraron reservas con estos filtros
                  </td>
                </tr>
              ) : paginadas.map(r => {
                const mesa = r.mesaId ? getMesaById(r.mesaId) : null;
                return (
                  <tr
                    key={r.id}
                    className="border-b border-stone-800/40 hover:bg-stone-800/20 transition-colors cursor-pointer"
                    onClick={() => setReservaModal(r)}
                  >
                    <td className="px-4 py-3 font-sans text-xs text-stone-600">{r.numero}</td>
                    <td className="px-4 py-3 font-sans text-xs text-stone-400">{formatFechaCorta(r.fecha)}</td>
                    <td className="px-4 py-3 font-sans text-sm text-[#D4A853]">{r.hora}</td>
                    <td className="px-4 py-3 font-sans text-sm text-stone-200 max-w-[130px] truncate">{r.nombre}</td>
                    <td className="px-4 py-3 font-sans text-xs text-stone-500">{r.telefono}</td>
                    <td className="px-4 py-3 font-sans text-xs text-stone-400">{r.personas}</td>
                    <td className="px-4 py-3 font-sans text-xs text-stone-500">{mesa ? `M${mesa.numero}` : '—'}</td>
                    <td className="px-4 py-3 font-sans text-xs text-stone-500">{r.zona}</td>
                    <td className="px-4 py-3">
                      <span className={`font-sans text-[10px] px-2 py-0.5 rounded-full border ${getEstadoColor(r.estado)}`}>{r.estado}</span>
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex gap-1">
                        {r.estado === 'pendiente' && (
                          <button
                            onClick={() => actualizarEstado(r.id, 'confirmada')}
                            className="p-1.5 rounded bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                            title="Confirmar"
                          >
                            <Check size={12} />
                          </button>
                        )}
                        {(r.estado === 'pendiente' || r.estado === 'confirmada') && (
                          <button
                            onClick={() => actualizarEstado(r.id, 'completada')}
                            className="p-1.5 rounded bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                            title="Completar"
                          >
                            <Clock size={12} />
                          </button>
                        )}
                        {r.estado !== 'cancelada' && (
                          <button
                            onClick={() => actualizarEstado(r.id, 'cancelada')}
                            className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                            title="Cancelar"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {totalPaginas > 1 && (
          <div className="px-5 py-3 border-t border-stone-800 flex items-center justify-between">
            <button
              disabled={pagina === 1}
              onClick={() => setPagina(p => p - 1)}
              className="flex items-center gap-1 font-sans text-xs text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={14} /> Anterior
            </button>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(totalPaginas, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPagina(p)}
                    className="w-7 h-7 rounded font-sans text-xs transition-colors"
                    style={{
                      background: pagina === p ? '#D4A853' : 'transparent',
                      color: pagina === p ? '#000' : '#78716C',
                    }}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
            <button
              disabled={pagina === totalPaginas}
              onClick={() => setPagina(p => p + 1)}
              className="flex items-center gap-1 font-sans text-xs text-stone-400 hover:text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Siguiente <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Modal detalle */}
      {reservaModal && (
        <Modal open={!!reservaModal} onClose={() => setReservaModal(null)} titulo={`${reservaModal.numero} — ${reservaModal.nombre}`} ancho="max-w-md">
          <div className="space-y-3">
            {([
              ['Fecha', `${formatFechaCorta(reservaModal.fecha)} a las ${reservaModal.hora}`],
              ['Personas', reservaModal.personas.toString()],
              ['Email', reservaModal.email],
              ['Teléfono', reservaModal.telefono],
              ['Zona', reservaModal.zona],
              ['Mesa', (() => { const m = reservaModal.mesaId ? getMesaById(reservaModal.mesaId) : null; return m ? `Mesa ${m.numero} (${m.zona})` : 'Sin asignar'; })()],
              ['Notas', reservaModal.notas || '—'],
              ['Estado', reservaModal.estado],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <span className="font-sans text-xs text-stone-500 w-20 shrink-0">{k}</span>
                <span className="font-sans text-sm text-stone-200">{v}</span>
              </div>
            ))}
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-800">
              {reservaModal.estado === 'pendiente' && (
                <button onClick={() => { actualizarEstado(reservaModal.id, 'confirmada'); setReservaModal(null); }}
                  className="flex-1 py-2 rounded-lg font-sans text-xs bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20">
                  Confirmar
                </button>
              )}
              {(reservaModal.estado === 'pendiente' || reservaModal.estado === 'confirmada') && (
                <button onClick={() => { actualizarEstado(reservaModal.id, 'completada'); setReservaModal(null); }}
                  className="flex-1 py-2 rounded-lg font-sans text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20">
                  Completada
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
