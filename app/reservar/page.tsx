'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Check, Loader2 } from 'lucide-react';
import { useReservas } from '@/contexts/ReservaContext';
import { calcularDisponibilidad, asignarMesaAutomatica, isLunes, validarEmail, validarTelefono, formatFecha } from '@/lib/utils';
import { ZonaMesa } from '@/lib/types';
import Link from 'next/link';

const ZONAS: (ZonaMesa | 'Sin preferencia')[] = ['Sin preferencia', 'Ventana', 'Centro', 'Barra', 'Interior', 'Privado', 'Terraza'];

function IndicadorPasos({ pasoActual }: { pasoActual: number }) {
  const pasos = ['Fecha', 'Hora', 'Datos', 'Confirmación'];
  return (
    <div className="flex items-center justify-center mb-10">
      {pasos.map((paso, i) => {
        const num = i + 1;
        const activo = num === pasoActual;
        const completado = num < pasoActual;
        return (
          <div key={paso} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-sans font-medium transition-all duration-300"
                style={{
                  background: activo || completado ? '#D4A853' : '#292524',
                  color: activo || completado ? '#000' : '#78716C',
                  border: activo ? '2px solid #D4A853' : completado ? '2px solid #D4A853' : '2px solid #44403C',
                }}
              >
                {completado ? <Check size={14} /> : num}
              </div>
              <span className="font-sans text-[10px] mt-1" style={{ color: activo ? '#D4A853' : '#78716C' }}>
                {paso}
              </span>
            </div>
            {i < pasos.length - 1 && (
              <div
                className="w-12 md:w-20 h-px mx-1 mb-4 transition-all duration-500"
                style={{ background: completado ? '#D4A853' : '#44403C' }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function CalendarioReserva({
  seleccionado,
  onSeleccionar,
}: {
  seleccionado: string;
  onSeleccionar: (fecha: string) => void;
}) {
  const hoy = new Date();
  const [mes, setMes] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1));

  const diasEnMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const primerDia = new Date(mes.getFullYear(), mes.getMonth(), 1).getDay();
  const ajustePrimerDia = primerDia === 0 ? 6 : primerDia - 1; // Lunes primero

  const maxFecha = new Date(hoy);
  maxFecha.setDate(maxFecha.getDate() + 30);

  const diasSemana = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];

  function getDateStr(dia: number) {
    return `${mes.getFullYear()}-${(mes.getMonth() + 1).toString().padStart(2, '0')}-${dia.toString().padStart(2, '0')}`;
  }

  function esHoy(dia: number) {
    const d = new Date(mes.getFullYear(), mes.getMonth(), dia);
    return d.toDateString() === hoy.toDateString();
  }

  function esPasado(dia: number) {
    const d = new Date(mes.getFullYear(), mes.getMonth(), dia);
    return d < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  }

  function esFuturoLejano(dia: number) {
    const d = new Date(mes.getFullYear(), mes.getMonth(), dia);
    return d > maxFecha;
  }

  function esLunesDia(dia: number) {
    return new Date(mes.getFullYear(), mes.getMonth(), dia).getDay() === 1;
  }

  const mesNombre = mes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  function irMesAnterior() {
    setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1));
  }
  function irMesSiguiente() {
    setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1));
  }

  const puedeIrAntes = mes.getFullYear() > hoy.getFullYear() || mes.getMonth() > hoy.getMonth();
  const puedeIrDespues = (() => {
    const limite = new Date(hoy.getFullYear(), hoy.getMonth() + 2, 0);
    return mes < new Date(limite.getFullYear(), limite.getMonth(), 1);
  })();

  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={irMesAnterior}
          disabled={!puedeIrAntes}
          className="p-2 rounded-lg hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed text-stone-400 hover:text-stone-100 transition-colors"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-sans text-sm text-stone-200 capitalize">{mesNombre}</span>
        <button
          onClick={irMesSiguiente}
          disabled={!puedeIrDespues}
          className="p-2 rounded-lg hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed text-stone-400 hover:text-stone-100 transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 mb-2">
        {diasSemana.map(d => (
          <div key={d} className="text-center font-sans text-[10px] text-stone-500 uppercase py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: ajustePrimerDia }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: diasEnMes }).map((_, i) => {
          const dia = i + 1;
          const dateStr = getDateStr(dia);
          const deshabilitado = esPasado(dia) || esLunesDia(dia) || esFuturoLejano(dia);
          const selec = seleccionado === dateStr;
          const hoyDia = esHoy(dia);
          const lunes = esLunesDia(dia);

          return (
            <button
              key={dia}
              disabled={deshabilitado}
              onClick={() => onSeleccionar(dateStr)}
              className="relative aspect-square rounded-lg text-xs font-sans transition-all duration-150 flex flex-col items-center justify-center"
              style={{
                background: selec ? '#D4A853' : 'transparent',
                color: selec ? '#000' : deshabilitado ? '#57534E' : '#E7E5E4',
                border: hoyDia && !selec ? '1px dashed #D4A853' : selec ? '1px solid #D4A853' : '1px solid transparent',
                cursor: deshabilitado ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={e => {
                if (!deshabilitado && !selec) (e.currentTarget as HTMLElement).style.background = 'rgba(212,168,83,0.15)';
              }}
              onMouseLeave={e => {
                if (!selec) (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              {dia}
              {lunes && (
                <span className="text-[7px] text-red-500 leading-none">Cerrado</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ReservarPage() {
  const router = useRouter();
  const { reservas, crearReserva } = useReservas();

  const [paso, setPaso] = useState(1);
  const [fecha, setFecha] = useState('');
  const [personas, setPersonas] = useState(0);
  const [hora, setHora] = useState('');
  const [enviando, setEnviando] = useState(false);

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    zona: 'Sin preferencia' as ZonaMesa | 'Sin preferencia',
    notas: '',
    aceptaPolitica: false,
  });

  const [errores, setErrores] = useState<Record<string, string>>({});

  const disponibilidad = useMemo(() => {
    if (!fecha || !personas) return [];
    return calcularDisponibilidad(fecha, personas, reservas);
  }, [fecha, personas, reservas]);

  function validarPaso3() {
    const e: Record<string, string> = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!validarEmail(form.email)) e.email = 'Email no válido';
    if (!validarTelefono(form.telefono)) e.telefono = 'Teléfono español no válido (9 dígitos, empieza por 6/7/8/9)';
    if (!form.aceptaPolitica) e.aceptaPolitica = 'Debes aceptar la política de cancelación';
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  async function confirmarReserva() {
    if (!validarPaso3()) return;
    setEnviando(true);
    await new Promise(r => setTimeout(r, 1500));

    const mesaId = asignarMesaAutomatica(personas, form.zona, fecha, hora, 90, reservas);

    const nueva = crearReserva({
      nombre: form.nombre,
      email: form.email,
      telefono: form.telefono,
      fecha,
      hora,
      personas,
      duracion: 90,
      mesaId,
      zona: form.zona,
      notas: form.notas,
      estado: 'confirmada',
    });

    router.push(`/confirmacion/${nueva.id}`);
  }

  return (
    <div className="min-h-screen bg-[#0C0A09] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Cabecera */}
        <div className="text-center mb-8">
          <Link href="/" className="font-serif text-lg text-[#D4A853]">La Brasería de Martín</Link>
          <h1 className="font-serif text-3xl text-stone-100 mt-2">Reservar mesa</h1>
        </div>

        <IndicadorPasos pasoActual={paso} />

        <div className="bg-stone-900/50 border border-stone-800 rounded-2xl p-6 md:p-8">

          {/* PASO 1 */}
          {paso === 1 && (
            <div className="animate-fadeInUp">
              <h2 className="font-serif text-xl text-stone-100 mb-6 text-center">Selecciona fecha y personas</h2>

              <CalendarioReserva seleccionado={fecha} onSeleccionar={setFecha} />

              <div className="mt-8">
                <p className="font-sans text-sm text-stone-400 mb-3 text-center">Número de personas</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      onClick={() => setPersonas(n)}
                      className="w-10 h-10 rounded-full font-sans text-sm font-medium transition-all duration-150"
                      style={{
                        background: personas === n ? '#D4A853' : '#292524',
                        color: personas === n ? '#000' : '#A8A29E',
                        border: personas === n ? '2px solid #D4A853' : '2px solid #44403C',
                        transform: personas === n ? 'scale(1.1)' : 'scale(1)',
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <button
                disabled={!fecha || !personas}
                onClick={() => setPaso(2)}
                className="w-full mt-8 py-3 rounded-lg font-sans font-medium text-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: fecha && personas ? '#D4A853' : '#44403C',
                  color: fecha && personas ? '#000' : '#78716C',
                }}
              >
                Continuar
              </button>
            </div>
          )}

          {/* PASO 2 */}
          {paso === 2 && (
            <div className="animate-fadeInUp">
              <div className="flex items-center justify-between mb-6">
                <div className="font-sans text-sm text-stone-400">
                  <span className="text-stone-200 capitalize">{fecha ? formatFecha(fecha) : ''}</span>
                  {' · '}
                  <span className="text-stone-200">{personas} persona{personas !== 1 ? 's' : ''}</span>
                </div>
                <button
                  onClick={() => { setPaso(1); setHora(''); }}
                  className="font-sans text-xs text-[#D4A853] hover:underline"
                >
                  Cambiar
                </button>
              </div>

              <h2 className="font-serif text-xl text-stone-100 mb-6">Selecciona la hora</h2>

              {isLunes(fecha) ? (
                <p className="text-red-400 font-sans text-sm text-center py-8">El restaurante está cerrado los lunes.</p>
              ) : (
                <>
                  {[
                    { servicio: 'Almuerzo', label: '13:00 - 16:00' },
                    { servicio: 'Cena', label: '20:00 - 23:30' },
                  ].map(({ servicio, label }) => (
                    <div key={servicio} className="mb-6">
                      <p className="font-sans text-xs uppercase tracking-widest text-stone-500 mb-3">
                        {servicio} ({label})
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {disponibilidad
                          .filter(f => f.servicio === servicio.toLowerCase())
                          .map(f => {
                            const selec = hora === f.hora;
                            return (
                              <button
                                key={f.hora}
                                disabled={!f.disponible}
                                onClick={() => setHora(f.hora)}
                                title={!f.disponible ? `No hay mesas para ${personas} personas a esta hora` : ''}
                                className="relative p-2 rounded-lg text-center transition-all duration-150"
                                style={{
                                  background: selec ? '#D4A853' : !f.disponible ? '#1C1917' : '#292524',
                                  border: selec ? '1px solid #D4A853' : '1px solid #44403C',
                                  cursor: !f.disponible ? 'not-allowed' : 'pointer',
                                  opacity: !f.disponible ? 0.5 : 1,
                                }}
                              >
                                <div
                                  className="font-sans text-sm font-medium"
                                  style={{
                                    color: selec ? '#000' : !f.disponible ? '#57534E' : '#E7E5E4',
                                    textDecoration: !f.disponible ? 'line-through' : 'none',
                                  }}
                                >
                                  {f.hora}
                                </div>
                                {f.disponible && !selec && (
                                  <div className="font-sans text-[9px] text-stone-500 mt-0.5">
                                    {f.mesasDisponibles} mesa{f.mesasDisponibles !== 1 ? 's' : ''}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </>
              )}

              <button
                disabled={!hora}
                onClick={() => setPaso(3)}
                className="w-full mt-4 py-3 rounded-lg font-sans font-medium text-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: hora ? '#D4A853' : '#44403C',
                  color: hora ? '#000' : '#78716C',
                }}
              >
                Continuar
              </button>
            </div>
          )}

          {/* PASO 3 */}
          {paso === 3 && (
            <div className="animate-fadeInUp">
              {/* Resumen */}
              <div className="bg-stone-800/60 rounded-xl p-4 mb-6 flex flex-wrap gap-4 justify-between items-center">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Fecha</p>
                  <p className="font-sans text-sm text-stone-200 capitalize">{formatFecha(fecha)}</p>
                </div>
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Hora</p>
                  <p className="font-sans text-sm text-stone-200">{hora}</p>
                </div>
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-stone-500">Personas</p>
                  <p className="font-sans text-sm text-stone-200">{personas}</p>
                </div>
                <button onClick={() => setPaso(2)} className="font-sans text-xs text-[#D4A853] hover:underline">
                  Cambiar
                </button>
              </div>

              <h2 className="font-serif text-xl text-stone-100 mb-6">Tus datos</h2>

              <div className="space-y-4">
                {/* Nombre */}
                <div>
                  <label className="font-sans text-xs text-stone-400 block mb-1">Nombre completo *</label>
                  <input
                    type="text"
                    value={form.nombre}
                    onChange={e => {
                      setForm(f => ({ ...f, nombre: e.target.value }));
                      if (errores.nombre) setErrores(er => ({ ...er, nombre: '' }));
                    }}
                    className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 outline-none transition-all"
                    style={{
                      border: errores.nombre ? '1px solid #EF4444' : form.nombre ? '1px solid #22C55E' : '1px solid #44403C',
                    }}
                    onFocus={e => { if (!errores.nombre) (e.target as HTMLInputElement).style.borderColor = '#D4A853'; }}
                    onBlur={e => {
                      if (!errores.nombre) (e.target as HTMLInputElement).style.borderColor = form.nombre ? '#22C55E' : '#44403C';
                    }}
                    placeholder="Ana García"
                  />
                  {errores.nombre && <p className="font-sans text-xs text-red-400 mt-1">{errores.nombre}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="font-sans text-xs text-stone-400 block mb-1">Email *</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => {
                      setForm(f => ({ ...f, email: e.target.value }));
                      if (errores.email) setErrores(er => ({ ...er, email: '' }));
                    }}
                    className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 outline-none transition-all"
                    style={{
                      border: errores.email ? '1px solid #EF4444' : validarEmail(form.email) ? '1px solid #22C55E' : '1px solid #44403C',
                    }}
                    onFocus={e => { if (!errores.email) (e.target as HTMLInputElement).style.borderColor = '#D4A853'; }}
                    onBlur={e => {
                      (e.target as HTMLInputElement).style.borderColor = errores.email ? '#EF4444' : validarEmail(form.email) ? '#22C55E' : '#44403C';
                    }}
                    placeholder="ana@ejemplo.es"
                  />
                  {errores.email && <p className="font-sans text-xs text-red-400 mt-1">{errores.email}</p>}
                </div>

                {/* Teléfono */}
                <div>
                  <label className="font-sans text-xs text-stone-400 block mb-1">Teléfono *</label>
                  <input
                    type="tel"
                    value={form.telefono}
                    onChange={e => {
                      setForm(f => ({ ...f, telefono: e.target.value }));
                      if (errores.telefono) setErrores(er => ({ ...er, telefono: '' }));
                    }}
                    className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 outline-none transition-all"
                    style={{
                      border: errores.telefono ? '1px solid #EF4444' : validarTelefono(form.telefono) ? '1px solid #22C55E' : '1px solid #44403C',
                    }}
                    onFocus={e => { if (!errores.telefono) (e.target as HTMLInputElement).style.borderColor = '#D4A853'; }}
                    onBlur={e => {
                      (e.target as HTMLInputElement).style.borderColor = errores.telefono ? '#EF4444' : validarTelefono(form.telefono) ? '#22C55E' : '#44403C';
                    }}
                    placeholder="612 345 678"
                  />
                  {errores.telefono && <p className="font-sans text-xs text-red-400 mt-1">{errores.telefono}</p>}
                </div>

                {/* Zona */}
                <div>
                  <label className="font-sans text-xs text-stone-400 block mb-1">Zona preferida</label>
                  <select
                    value={form.zona}
                    onChange={e => setForm(f => ({ ...f, zona: e.target.value as ZonaMesa | 'Sin preferencia' }))}
                    className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853] transition-colors"
                  >
                    {ZONAS.map(z => <option key={z} value={z}>{z}</option>)}
                  </select>
                </div>

                {/* Notas */}
                <div>
                  <label className="font-sans text-xs text-stone-400 block mb-1">Notas especiales (opcional)</label>
                  <textarea
                    value={form.notas}
                    onChange={e => setForm(f => ({ ...f, notas: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg font-sans text-sm bg-[#1C1917] text-stone-100 border border-stone-700 outline-none focus:border-[#D4A853] transition-colors resize-none"
                    placeholder="Cumpleaños, alergias, silla de bebé..."
                  />
                </div>

                {/* Política */}
                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div
                      onClick={() => {
                        setForm(f => ({ ...f, aceptaPolitica: !f.aceptaPolitica }));
                        if (errores.aceptaPolitica) setErrores(er => ({ ...er, aceptaPolitica: '' }));
                      }}
                      className="w-5 h-5 rounded border flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                      style={{
                        background: form.aceptaPolitica ? '#D4A853' : 'transparent',
                        borderColor: errores.aceptaPolitica ? '#EF4444' : form.aceptaPolitica ? '#D4A853' : '#44403C',
                      }}
                    >
                      {form.aceptaPolitica && <Check size={12} className="text-black" />}
                    </div>
                    <span className="font-sans text-xs text-stone-400">
                      Acepto la política de cancelación. Las reservas pueden cancelarse sin coste hasta 24 horas antes.
                    </span>
                  </label>
                  {errores.aceptaPolitica && <p className="font-sans text-xs text-red-400 mt-1">{errores.aceptaPolitica}</p>}
                </div>
              </div>

              <button
                onClick={confirmarReserva}
                disabled={enviando}
                className="w-full mt-8 py-4 rounded-lg font-sans font-medium text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70"
                style={{ background: '#D4A853', color: '#000' }}
              >
                {enviando ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Procesando reserva...
                  </>
                ) : (
                  'Confirmar reserva'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
