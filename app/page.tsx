import Link from 'next/link';
import { Clock, MapPin, Phone, ChevronDown, ExternalLink } from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

const ENTRANTES = [
  { nombre: 'Croquetas de pitu de caleya', precio: '8.50' },
  { nombre: 'Ensalada de ventresca', precio: '12.00' },
  { nombre: 'Tortos con picadillo', precio: '9.50' },
  { nombre: 'Pulpo a la brasa', precio: '14.00' },
  { nombre: 'Tabla de quesos asturianos', precio: '11.00' },
  { nombre: 'Tartar de atún rojo', precio: '13.50' },
];

const PRINCIPALES = [
  { nombre: 'Cachopo de ternera', precio: '18.00' },
  { nombre: 'Merluza de pincho', precio: '22.00' },
  { nombre: 'Solomillo a la sidra', precio: '24.00' },
  { nombre: 'Fabada asturiana', precio: '15.00' },
  { nombre: 'Lubina a la espalda', precio: '20.00' },
  { nombre: 'Chuletón de buey', precio: '28.00' },
  { nombre: 'Risotto de boletus', precio: '16.00' },
  { nombre: 'Rape a la plancha', precio: '21.00' },
];

const POSTRES = [
  { nombre: 'Arroz con leche', precio: '6.50' },
  { nombre: 'Tarta de queso cabrales', precio: '7.00' },
  { nombre: 'Frixuelos', precio: '5.50' },
  { nombre: 'Coulant de chocolate', precio: '7.50' },
];

const GALERIA = [
  { texto: 'Interior del restaurante', bg: 'from-stone-800 to-stone-900' },
  { texto: 'Plato del día', bg: 'from-amber-950 to-stone-900' },
  { texto: 'Terraza', bg: 'from-stone-700 to-stone-900' },
  { texto: 'Cocina vista', bg: 'from-red-950 to-stone-900' },
  { texto: 'Postre especial', bg: 'from-amber-900 to-stone-950' },
  { texto: 'Bodega', bg: 'from-stone-800 to-stone-950' },
];

function PlatoItem({ nombre, precio }: { nombre: string; precio: string }) {
  return (
    <div className="flex items-baseline gap-1 py-2 border-b border-stone-800 last:border-0">
      <span className="font-sans text-sm text-stone-200">{nombre}</span>
      <span className="flex-1 border-b border-dotted border-stone-700 mx-2 mb-1 min-w-4" />
      <span className="font-sans text-sm text-[#D4A853] shrink-0">{precio} €</span>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0C0A09]">
      <Navbar />

      {/* HERO */}
      <section
        className="relative h-screen flex items-center justify-center text-center overflow-hidden"
        style={{
          background: 'radial-gradient(ellipse at center, #1C1411 0%, #0C0A09 70%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, #D4A853 0px, #D4A853 1px, transparent 1px, transparent 40px)`,
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto px-6 animate-fadeInUp">
          <div className="font-sans text-xs uppercase tracking-[0.4em] text-[#D4A853] mb-6">
            Restaurante — Oviedo, Asturias
          </div>
          <h1 className="font-serif text-5xl md:text-7xl text-stone-100 mb-4 leading-tight">
            La Brasería<br />
            <span className="text-[#D4A853]">de Martín</span>
          </h1>
          <p className="font-sans text-lg md:text-xl text-stone-400 mb-3">
            Cocina moderna con alma asturiana
          </p>
          <p className="font-sans text-sm text-stone-500 mb-10">
            Calle Uría 12, Oviedo &nbsp;·&nbsp; Mar — Dom 13:00 - 16:00 / 20:00 - 23:30
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/reservar"
              className="font-sans text-sm font-medium px-8 py-4 rounded bg-[#D4A853] text-black hover:bg-[#E8C47A] transition-all duration-200 hover:scale-105 hover:shadow-[0_0_30px_rgba(212,168,83,0.3)]"
            >
              Reservar mesa
            </Link>
            <a
              href="#carta"
              className="font-sans text-sm font-medium px-8 py-4 rounded border border-[#D4A853] text-[#D4A853] hover:bg-[#D4A853]/10 transition-all duration-200"
            >
              Ver carta
            </a>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown size={24} className="text-stone-600" />
        </div>
      </section>

      {/* INFO */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <Clock size={22} className="text-[#D4A853]" />,
              titulo: 'Horarios',
              contenido: ['Mar — Vie: 13:00 - 16:00', '20:00 - 23:30', 'Sáb — Dom: hasta 16:30', 'Lunes cerrado'],
            },
            {
              icon: <MapPin size={22} className="text-[#D4A853]" />,
              titulo: 'Ubicación',
              contenido: ['Calle Uría 12', 'Oviedo, Asturias', 'CP 33003', 'Parking en C/ Uría'],
            },
            {
              icon: <Phone size={22} className="text-[#D4A853]" />,
              titulo: 'Contacto',
              contenido: ['985 123 456', 'info@braseriamartin.es', 'WhatsApp: 612 345 678', 'Reservas online 24h'],
            },
          ].map(({ icon, titulo, contenido }) => (
            <div
              key={titulo}
              className="p-6 rounded-xl border border-stone-800 bg-stone-900/50 hover:border-stone-700 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                {icon}
                <h3 className="font-serif text-lg text-stone-100">{titulo}</h3>
              </div>
              <div className="font-sans text-sm text-stone-400 space-y-1">
                {contenido.map(l => <p key={l}>{l}</p>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GALERIA */}
      <section id="galeria" className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-[#D4A853] mb-2">Galería</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-100">Nuestra experiencia</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {GALERIA.map(({ texto, bg }) => (
            <div
              key={texto}
              className={`relative aspect-[4/3] rounded-xl bg-gradient-to-br ${bg} border border-stone-800 group overflow-hidden cursor-pointer`}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-sans text-sm text-stone-500">{texto}</span>
              </div>
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <ExternalLink size={28} className="text-[#D4A853]" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CARTA */}
      <section id="carta" className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-[#D4A853] mb-2">Nuestra cocina</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-100">La carta</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { titulo: 'Entrantes', platos: ENTRANTES },
            { titulo: 'Principales', platos: PRINCIPALES },
            { titulo: 'Postres', platos: POSTRES },
          ].map(({ titulo, platos }) => (
            <div key={titulo} className="p-6 rounded-xl border border-stone-800 bg-stone-900/30">
              <h3 className="font-serif text-xl text-[#D4A853] mb-1 text-center">{titulo}</h3>
              <div className="w-8 h-px bg-[#D4A853] mx-auto mb-5" />
              {platos.map(p => <PlatoItem key={p.nombre} {...p} />)}
            </div>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="rounded-2xl border border-[#D4A853]/20 bg-[#D4A853]/5 px-8 py-14 text-center">
          <p className="font-sans text-xs uppercase tracking-[0.3em] text-[#D4A853] mb-4">Reserva tu experiencia</p>
          <h2 className="font-serif text-3xl md:text-4xl text-stone-100 mb-4 max-w-xl mx-auto">
            Reserva tu mesa ahora y disfruta de una experiencia gastronómica única
          </h2>
          <p className="font-sans text-stone-400 mb-8">
            Disponible martes a domingo. Reserva online en menos de 2 minutos.
          </p>
          <Link
            href="/reservar"
            className="inline-block font-sans font-medium px-10 py-4 rounded bg-[#D4A853] text-black hover:bg-[#E8C47A] transition-all duration-200 hover:scale-105 hover:shadow-[0_0_40px_rgba(212,168,83,0.25)]"
          >
            Reservar mesa
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
