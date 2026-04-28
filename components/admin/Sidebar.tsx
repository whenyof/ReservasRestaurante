'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, CalendarDays, BookOpen, Map, BarChart3,
  UtensilsCrossed, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useState } from 'react';
import { useReservas } from '@/contexts/ReservaContext';

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Reservas', href: '/admin/reservas', icon: BookOpen },
  { label: 'Mesas', href: '/admin/mesas', icon: Map },
  { label: 'Calendario', href: '/admin/calendario', icon: CalendarDays },
  { label: 'Estadísticas', href: '/admin/estadisticas', icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useReservas();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className="flex flex-col border-r border-stone-800 bg-stone-950 transition-all duration-300 shrink-0"
      style={{ width: collapsed ? '64px' : '240px' }}
    >
      {/* Logo */}
      <div className="px-4 py-5 border-b border-stone-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#D4A853]/10 border border-[#D4A853]/30 flex items-center justify-center shrink-0">
          <UtensilsCrossed size={18} className="text-[#D4A853]" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="font-sans text-xs font-semibold text-[#D4A853] truncate">ReservaGo</div>
            <div className="font-sans text-[10px] text-stone-500 truncate">La Brasería de Martín</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const activo = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group"
              style={{
                background: activo ? 'rgba(212,168,83,0.08)' : 'transparent',
                borderLeft: activo ? '2px solid #D4A853' : '2px solid transparent',
                color: activo ? '#D4A853' : '#A8A29E',
              }}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && (
                <span className="font-sans text-sm truncate">{label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-stone-800 p-3 space-y-2">
        {!collapsed && (
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-[#D4A853]/20 border border-[#D4A853]/30 flex items-center justify-center shrink-0">
              <span className="font-sans text-xs text-[#D4A853] font-medium">MG</span>
            </div>
            <div className="overflow-hidden">
              <div className="font-sans text-xs text-stone-300 truncate">Martín García</div>
              <div className="font-sans text-[10px] text-stone-600">Administrador</div>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-stone-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title={collapsed ? 'Cerrar sesión' : undefined}
        >
          <LogOut size={16} className="shrink-0" />
          {!collapsed && <span className="font-sans text-xs">Cerrar sesión</span>}
        </button>
        <button
          onClick={() => setCollapsed(v => !v)}
          className="w-full flex items-center justify-center py-1.5 rounded-lg text-stone-600 hover:text-stone-400 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
    </aside>
  );
}
