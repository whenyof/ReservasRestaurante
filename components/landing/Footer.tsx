import Link from 'next/link';
import { MapPin, Phone, Clock, Share2, AtSign } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-950 border-t border-stone-800">
      <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <h3 className="font-serif text-xl text-[#D4A853] mb-3">La Brasería de Martín</h3>
          <p className="font-sans text-sm text-stone-400 leading-relaxed">
            Cocina moderna con alma asturiana. Tradición e innovación en cada plato.
          </p>
          <div className="flex gap-3 mt-5">
            <a href="#" className="p-2 rounded-full border border-stone-700 text-stone-400 hover:border-[#D4A853] hover:text-[#D4A853] transition-colors">
              <AtSign size={16} />
            </a>
            <a href="#" className="p-2 rounded-full border border-stone-700 text-stone-400 hover:border-[#D4A853] hover:text-[#D4A853] transition-colors">
              <Share2 size={16} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-xs uppercase tracking-widest text-stone-500 mb-4">Horarios</h4>
          <div className="font-sans text-sm text-stone-400 space-y-2">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-[#D4A853]" />
              <span>Mar — Vie: 13:00 - 16:00 / 20:00 - 23:30</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-[#D4A853]" />
              <span>Sáb — Dom: 13:00 - 16:30 / 20:00 - 23:30</span>
            </div>
            <div className="text-red-400">Lunes: Cerrado</div>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-xs uppercase tracking-widest text-stone-500 mb-4">Contacto</h4>
          <div className="font-sans text-sm text-stone-400 space-y-2">
            <div className="flex items-start gap-2">
              <MapPin size={14} className="text-[#D4A853] mt-0.5 shrink-0" />
              <span>Calle Uría 12, Oviedo, Asturias</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={14} className="text-[#D4A853]" />
              <span>985 123 456</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-xs uppercase tracking-widest text-stone-500 mb-4">Legal</h4>
          <div className="font-sans text-sm text-stone-500 space-y-2">
            <div><Link href="#" className="hover:text-[#D4A853] transition-colors">Aviso legal</Link></div>
            <div><Link href="#" className="hover:text-[#D4A853] transition-colors">Política de privacidad</Link></div>
            <div><Link href="#" className="hover:text-[#D4A853] transition-colors">Política de cookies</Link></div>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-800 px-6 py-4">
        <p className="text-center font-sans text-xs text-stone-600">
          &copy; {new Date().getFullYear()} La Brasería de Martín. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
