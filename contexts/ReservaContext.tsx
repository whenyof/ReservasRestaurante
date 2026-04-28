'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Reserva, EstadoReserva, Mesa } from '@/lib/types';
import { generarReservasIniciales, MESAS } from '@/lib/data';

interface Toast {
  id: string;
  mensaje: string;
  tipo: 'exito' | 'error' | 'info';
}

interface ReservaContextType {
  reservas: Reserva[];
  mesas: Mesa[];
  adminAutenticado: boolean;
  toasts: Toast[];
  crearReserva: (reserva: Omit<Reserva, 'id' | 'numero' | 'creadaEn'>) => Reserva;
  actualizarEstado: (id: string, estado: EstadoReserva) => void;
  asignarMesaReserva: (reservaId: string, mesaId: string | null) => void;
  bloquearMesa: (mesaId: string, bloqueada: boolean) => void;
  login: () => void;
  logout: () => void;
  mostrarToast: (mensaje: string, tipo?: Toast['tipo']) => void;
}

const ReservaContext = createContext<ReservaContextType | null>(null);

export function ReservaProvider({ children }: { children: React.ReactNode }) {
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [mesas, setMesas] = useState<Mesa[]>(MESAS);
  const [adminAutenticado, setAdminAutenticado] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [contador, setContador] = useState(1);

  useEffect(() => {
    const iniciales = generarReservasIniciales();
    setReservas(iniciales);
    setContador(iniciales.length + 1);
  }, []);

  const mostrarToast = useCallback((mensaje: string, tipo: Toast['tipo'] = 'exito') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, mensaje, tipo }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  }, []);

  const crearReserva = useCallback((datos: Omit<Reserva, 'id' | 'numero' | 'creadaEn'>): Reserva => {
    const nueva: Reserva = {
      ...datos,
      id: `r${Date.now()}`,
      numero: `#RG-${contador.toString().padStart(3, '0')}`,
      creadaEn: new Date().toISOString(),
    };
    setReservas(prev => [...prev, nueva]);
    setContador(c => c + 1);
    mostrarToast(`Reserva ${nueva.numero} creada correctamente`);
    return nueva;
  }, [contador, mostrarToast]);

  const actualizarEstado = useCallback((id: string, estado: EstadoReserva) => {
    setReservas(prev => prev.map(r => r.id === id ? { ...r, estado } : r));
    const etiquetas: Record<EstadoReserva, string> = {
      pendiente: 'marcada como pendiente',
      confirmada: 'confirmada',
      completada: 'completada',
      cancelada: 'cancelada',
      'no-show': 'marcada como no-show',
    };
    mostrarToast(`Reserva ${etiquetas[estado]}`);
  }, [mostrarToast]);

  const asignarMesaReserva = useCallback((reservaId: string, mesaId: string | null) => {
    setReservas(prev => prev.map(r => r.id === reservaId ? { ...r, mesaId } : r));
    mostrarToast('Mesa asignada correctamente');
  }, [mostrarToast]);

  const bloquearMesa = useCallback((mesaId: string, bloqueada: boolean) => {
    setMesas(prev => prev.map(m => m.id === mesaId ? { ...m, bloqueada } : m));
    mostrarToast(bloqueada ? 'Mesa bloqueada' : 'Mesa desbloqueada', 'info');
  }, [mostrarToast]);

  const login = useCallback(() => setAdminAutenticado(true), []);
  const logout = useCallback(() => setAdminAutenticado(false), []);

  return (
    <ReservaContext.Provider value={{
      reservas, mesas, adminAutenticado, toasts,
      crearReserva, actualizarEstado, asignarMesaReserva,
      bloquearMesa, login, logout, mostrarToast,
    }}>
      {children}
    </ReservaContext.Provider>
  );
}

export function useReservas() {
  const ctx = useContext(ReservaContext);
  if (!ctx) throw new Error('useReservas must be used within ReservaProvider');
  return ctx;
}
