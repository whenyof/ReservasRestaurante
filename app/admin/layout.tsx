'use client';

import { useState } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import Sidebar from '@/components/admin/Sidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { usePathname } from 'next/navigation';

const TITULOS: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/reservas': 'Reservas',
  '/admin/mesas': 'Mapa de mesas',
  '/admin/calendario': 'Calendario',
  '/admin/estadisticas': 'Estadísticas',
};

function LoginScreen() {
  const { login } = useReservas();
  const [email, setEmail] = useState('admin@braseriamartin.es');
  const [pass, setPass] = useState('');

  return (
    <div className="min-h-screen bg-[#0C0A09] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-stone-900 border border-stone-800 rounded-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#D4A853]/10 border border-[#D4A853]/30 flex items-center justify-center mx-auto mb-4">
            <span className="font-serif text-xl text-[#D4A853]">R</span>
          </div>
          <h1 className="font-serif text-2xl text-stone-100">ReservaGo Admin</h1>
          <p className="font-sans text-sm text-stone-500 mt-1">La Brasería de Martín</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853] transition-colors"
            />
          </div>
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Contraseña</label>
            <input
              type="password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853] transition-colors"
              placeholder="••••••••"
              onKeyDown={e => e.key === 'Enter' && login()}
            />
          </div>
          <button
            onClick={login}
            className="w-full py-3 rounded-lg font-sans font-medium text-sm hover:opacity-90 transition-opacity mt-2"
            style={{ background: '#D4A853', color: '#000' }}
          >
            Acceder
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { adminAutenticado } = useReservas();
  const pathname = usePathname();
  const titulo = TITULOS[pathname] || 'Admin';

  if (!adminAutenticado) return <LoginScreen />;

  return (
    <div className="flex h-screen overflow-hidden bg-[#0C0A09]">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader titulo={titulo} />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
