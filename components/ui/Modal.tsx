'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  titulo?: string;
  children: React.ReactNode;
  ancho?: string;
}

export default function Modal({ open, onClose, titulo, children, ancho = 'max-w-lg' }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fadeIn" />
      <div
        className={`relative w-full ${ancho} bg-stone-900 border border-stone-700 rounded-xl shadow-2xl animate-scaleIn`}
        onClick={e => e.stopPropagation()}
      >
        {titulo && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-700">
            <h2 className="text-lg font-semibold text-stone-100 font-serif">{titulo}</h2>
            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-100 transition-colors p-1 rounded hover:bg-stone-700"
            >
              <X size={18} />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
