'use client';

import { useReservas } from '@/contexts/ReservaContext';
import { CheckCircle, XCircle, Info } from 'lucide-react';

export default function ToastContainer() {
  const { toasts } = useReservas();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className="animate-slideInRight pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg border shadow-xl min-w-[280px] max-w-[360px]"
          style={{
            background: toast.tipo === 'exito' ? '#14532d' : toast.tipo === 'error' ? '#7f1d1d' : '#1c1917',
            borderColor: toast.tipo === 'exito' ? '#16a34a' : toast.tipo === 'error' ? '#dc2626' : '#44403c',
          }}
        >
          {toast.tipo === 'exito' && <CheckCircle size={18} className="text-green-400 shrink-0" />}
          {toast.tipo === 'error' && <XCircle size={18} className="text-red-400 shrink-0" />}
          {toast.tipo === 'info' && <Info size={18} className="text-stone-400 shrink-0" />}
          <span className="text-sm text-stone-100 font-sans">{toast.mensaje}</span>
        </div>
      ))}
    </div>
  );
}
