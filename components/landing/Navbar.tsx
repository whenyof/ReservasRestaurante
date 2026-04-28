'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(12, 10, 9, 0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(68, 64, 60, 0.4)' : 'none',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-serif text-xl text-[#D4A853] tracking-wide">
          La Brasería
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {[
            ['Inicio', '/'],
            ['Carta', '#carta'],
            ['Galería', '#galeria'],
            ['Reservar', '/reservar'],
          ].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className="font-sans text-sm text-stone-300 hover:text-[#D4A853] transition-colors duration-200 tracking-wide"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/reservar"
            className="font-sans text-sm px-4 py-2 rounded border border-[#D4A853] text-[#D4A853] hover:bg-[#D4A853] hover:text-black transition-all duration-200"
          >
            Reservar mesa
          </Link>
        </nav>

        <button
          className="md:hidden text-stone-300 hover:text-[#D4A853]"
          onClick={() => setMenuOpen(v => !v)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-stone-950/98 border-t border-stone-800 px-6 py-4 flex flex-col gap-4">
          {[['Inicio', '/'], ['Carta', '#carta'], ['Galería', '#galeria']].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className="font-sans text-stone-300 hover:text-[#D4A853] py-2"
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/reservar"
            className="text-center py-3 rounded border border-[#D4A853] text-[#D4A853] font-sans"
            onClick={() => setMenuOpen(false)}
          >
            Reservar mesa
          </Link>
        </div>
      )}
    </header>
  );
}
