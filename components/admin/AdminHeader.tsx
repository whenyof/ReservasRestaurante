'use client';

import { Bell, Plus } from 'lucide-react';
import { useState } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import CrearReservaModal from './CrearReservaModal';

interface AdminHeaderProps {
  titulo: string;
}

export default function AdminHeader({ titulo }: AdminHeaderProps) {
  const { reservas } = useReservas();
  const [crearOpen, setCrearOpen] = useState(false);

  const hoy = new Date().toISOString().split('T')[0];
  const pendientesHoy = reservas.filter(r => r.fecha === hoy && r.estado === 'pendiente').length;

  return (
    <>
      <header className="h-14 border-b border-stone-800 bg-stone-950/80 backdrop-blur flex items-center justify-between px-6 shrink-0">
        <h1 className="font-serif text-lg text-stone-100">{titulo}</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell size={18} className="text-stone-500 hover:text-stone-300 cursor-pointer transition-colors" />
            {pendientesHoy > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center font-sans text-[9px] text-black font-bold">
                {pendientesHoy}
              </span>
            )}
          </div>
          <button
            onClick={() => setCrearOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-sans text-xs font-medium transition-all hover:opacity-90"
            style={{ background: '#D4A853', color: '#000' }}
          >
            <Plus size={14} />
            Nueva reserva
          </button>
        </div>
      </header>
      <CrearReservaModal open={crearOpen} onClose={() => setCrearOpen(false)} />
    </>
  );
}
