'use client';

import { use, useMemo } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Users, MapPin, QrCode } from 'lucide-react';
import { useReservas } from '@/contexts/ReservaContext';
import { getMesaById, formatFecha } from '@/lib/utils';

export default function ConfirmacionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { reservas } = useReservas();

  const reserva = useMemo(() => reservas.find(r => r.id === id), [reservas, id]);
  const mesa = reserva?.mesaId ? getMesaById(reserva.mesaId) : null;

  if (!reserva) {
    return (
      <div className="min-h-screen bg-[#0C0A09] flex items-center justify-center">
        <div className="text-center">
          <p className="font-sans text-stone-400 mb-4">Reserva no encontrada</p>
          <Link href="/" className="font-sans text-[#D4A853] hover:underline">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0C0A09] py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <Link href="/" className="font-serif text-lg text-[#D4A853]">La Brasería de Martín</Link>
        </div>

        {/* Check animado */}
        <div className="flex justify-center mb-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center animate-growCircle"
            style={{ background: 'rgba(34, 197, 94, 0.15)', border: '2px solid #22C55E' }}
          >
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path
                d="M8 20 L16 28 L32 12"
                stroke="#22C55E"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  strokeDasharray: 50,
                  strokeDashoffset: 0,
                  animation: 'drawCheck 0.6s ease 0.4s both',
                }}
              />
            </svg>
          </div>
        </div>

        <h1 className="font-serif text-4xl text-stone-100 text-center mb-2">Reserva confirmada</h1>
        <p className="font-sans text-stone-400 text-center mb-8">
          Te hemos enviado un email de confirmación a{' '}
          <span className="text-stone-200">{reserva.email}</span>
        </p>

        {/* Tarjeta de detalles */}
        <div className="bg-stone-900/60 border border-stone-700 rounded-2xl p-6 mb-6 animate-fadeInUp">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-stone-800">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Número de reserva</p>
              <p className="font-serif text-2xl text-[#D4A853]">{reserva.numero}</p>
            </div>
            <div className="text-right">
              <span
                className="font-sans text-xs px-3 py-1 rounded-full border"
                style={{
                  background: 'rgba(34, 197, 94, 0.1)',
                  color: '#22C55E',
                  borderColor: 'rgba(34, 197, 94, 0.3)',
                }}
              >
                Confirmada
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Calendar size={16} className="text-[#D4A853] shrink-0" />
              <div>
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Fecha</p>
                <p className="font-sans text-sm text-stone-200 capitalize">{formatFecha(reserva.fecha)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock size={16} className="text-[#D4A853] shrink-0" />
              <div>
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Hora</p>
                <p className="font-sans text-sm text-stone-200">{reserva.hora} (duración aproximada 90 min)</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Users size={16} className="text-[#D4A853] shrink-0" />
              <div>
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Personas</p>
                <p className="font-sans text-sm text-stone-200">{reserva.personas} persona{reserva.personas !== 1 ? 's' : ''}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin size={16} className="text-[#D4A853] shrink-0" />
              <div>
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">
                  Mesa y zona
                </p>
                <p className="font-sans text-sm text-stone-200">
                  {mesa ? `Mesa ${mesa.numero} — ${mesa.zona}` : reserva.zona !== 'Sin preferencia' ? reserva.zona : 'Por asignar'}
                </p>
              </div>
            </div>
          </div>

          {/* QR placeholder */}
          <div className="mt-6 pt-5 border-t border-stone-800 flex justify-center">
            <div
              className="w-28 h-28 rounded-xl border border-stone-700 flex flex-col items-center justify-center gap-2"
              style={{ background: '#1C1917' }}
            >
              <QrCode size={40} className="text-stone-600" />
              <span className="font-sans text-[9px] text-stone-600 uppercase tracking-widest">QR Code</span>
            </div>
          </div>
        </div>

        <p className="font-sans text-xs text-stone-500 text-center mb-6">
          Para cancelar o modificar tu reserva, contacta con nosotros en el 985 123 456
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button className="flex-1 py-3 rounded-lg border border-stone-700 font-sans text-sm text-stone-300 hover:border-stone-500 hover:text-stone-100 transition-colors">
            Añadir al calendario
          </button>
          <Link
            href="/"
            className="flex-1 py-3 rounded-lg font-sans text-sm font-medium text-center transition-all hover:opacity-90"
            style={{ background: '#D4A853', color: '#000' }}
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
