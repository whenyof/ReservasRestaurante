'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { useReservas } from '@/contexts/ReservaContext';
import { asignarMesaAutomatica, validarEmail, validarTelefono } from '@/lib/utils';
import { ZonaMesa } from '@/lib/types';

const ZONAS: (ZonaMesa | 'Sin preferencia')[] = ['Sin preferencia', 'Ventana', 'Centro', 'Barra', 'Interior', 'Privado', 'Terraza'];
const HORAS = ['13:00','13:30','14:00','14:30','15:00','15:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30'];

export default function CrearReservaModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { reservas, crearReserva } = useReservas();

  const hoy = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    nombre: '', email: '', telefono: '', fecha: hoy, hora: '21:00',
    personas: 2, zona: 'Sin preferencia' as ZonaMesa | 'Sin preferencia',
    notas: '', estado: 'confirmada' as const,
  });
  const [errores, setErrores] = useState<Record<string, string>>({});

  function validar() {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = 'Obligatorio';
    if (!validarEmail(form.email)) e.email = 'Email no válido';
    if (!validarTelefono(form.telefono)) e.telefono = 'Teléfono no válido';
    if (!form.fecha) e.fecha = 'Obligatorio';
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validar()) return;
    const mesaId = asignarMesaAutomatica(form.personas, form.zona, form.fecha, form.hora, 90, reservas);
    crearReserva({
      nombre: form.nombre, email: form.email, telefono: form.telefono,
      fecha: form.fecha, hora: form.hora, personas: form.personas,
      duracion: 90, mesaId, zona: form.zona, notas: form.notas, estado: form.estado,
    });
    onClose();
    setForm({ nombre: '', email: '', telefono: '', fecha: hoy, hora: '21:00', personas: 2, zona: 'Sin preferencia', notas: '', estado: 'confirmada' });
  }

  const inputClass = (campo: string) =>
    `w-full px-3 py-2 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border outline-none focus:border-[#D4A853] transition-colors ${errores[campo] ? 'border-red-500' : 'border-stone-700'}`;

  return (
    <Modal open={open} onClose={onClose} titulo="Nueva reserva manual" ancho="max-w-md">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Nombre *</label>
            <input className={inputClass('nombre')} value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Ana García" />
            {errores.nombre && <p className="font-sans text-[10px] text-red-400 mt-0.5">{errores.nombre}</p>}
          </div>
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Teléfono *</label>
            <input className={inputClass('telefono')} value={form.telefono} onChange={e => setForm(f => ({ ...f, telefono: e.target.value }))} placeholder="612345678" />
            {errores.telefono && <p className="font-sans text-[10px] text-red-400 mt-0.5">{errores.telefono}</p>}
          </div>
        </div>
        <div>
          <label className="font-sans text-xs text-stone-400 block mb-1">Email *</label>
          <input className={inputClass('email')} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="ana@gmail.com" />
          {errores.email && <p className="font-sans text-[10px] text-red-400 mt-0.5">{errores.email}</p>}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Fecha</label>
            <input type="date" className={inputClass('fecha')} value={form.fecha} onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))} />
          </div>
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Hora</label>
            <select className="w-full px-3 py-2 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853]" value={form.hora} onChange={e => setForm(f => ({ ...f, hora: e.target.value }))}>
              {HORAS.map(h => <option key={h} value={h}>{h}</option>)}
            </select>
          </div>
          <div>
            <label className="font-sans text-xs text-stone-400 block mb-1">Personas</label>
            <select className="w-full px-3 py-2 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853]" value={form.personas} onChange={e => setForm(f => ({ ...f, personas: +e.target.value }))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="font-sans text-xs text-stone-400 block mb-1">Zona</label>
          <select className="w-full px-3 py-2 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853]" value={form.zona} onChange={e => setForm(f => ({ ...f, zona: e.target.value as ZonaMesa | 'Sin preferencia' }))}>
            {ZONAS.map(z => <option key={z} value={z}>{z}</option>)}
          </select>
        </div>
        <div>
          <label className="font-sans text-xs text-stone-400 block mb-1">Notas</label>
          <textarea className="w-full px-3 py-2 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853] resize-none" rows={2} value={form.notas} onChange={e => setForm(f => ({ ...f, notas: e.target.value }))} />
        </div>
        <button onClick={handleSubmit} className="w-full py-2.5 rounded-lg font-sans text-sm font-medium mt-2" style={{ background: '#D4A853', color: '#000' }}>
          Crear reserva
        </button>
      </div>
    </Modal>
  );
}
