'use client';

import { useMemo } from 'react';
import { useReservas } from '@/contexts/ReservaContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { MESAS } from '@/lib/data';

const COLORES_ZONA = ['#D4A853', '#22C55E', '#3B82F6', '#A855F7', '#F97316'];
const COLORES_PERSONAS = ['#D4A853', '#22C55E', '#3B82F6', '#F97316'];

function KpiCard({
  titulo, valor, subtitulo, color = '#D4A853'
}: {
  titulo: string; valor: string | number; subtitulo?: string; color?: string;
}) {
  return (
    <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
      <p className="font-sans text-xs uppercase tracking-widest text-stone-500 mb-2">{titulo}</p>
      <p className="font-serif text-3xl" style={{ color }}>{valor}</p>
      {subtitulo && <p className="font-sans text-xs text-stone-500 mt-1">{subtitulo}</p>}
    </div>
  );
}

const tooltipStyle = {
  contentStyle: { background: '#1C1917', border: '1px solid #44403C', borderRadius: '8px', fontFamily: 'sans-serif', fontSize: '12px' },
  labelStyle: { color: '#A8A29E' },
  itemStyle: { color: '#E7E5E4' },
  cursor: { fill: 'rgba(212,168,83,0.06)' },
};

export default function EstadisticasPage() {
  const { reservas } = useReservas();

  const hoy = new Date();
  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().split('T')[0];
  const inicioMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1).toISOString().split('T')[0];
  const finMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth(), 0).toISOString().split('T')[0];

  const reservasMes = useMemo(() =>
    reservas.filter(r => r.fecha >= inicioMes && r.fecha <= hoy.toISOString().split('T')[0]),
    [reservas, inicioMes]
  );

  const reservasMesAnterior = useMemo(() =>
    reservas.filter(r => r.fecha >= inicioMesAnterior && r.fecha <= finMesAnterior),
    [reservas, inicioMesAnterior, finMesAnterior]
  );

  const totalMes = reservasMes.length;
  const totalMesAnterior = reservasMesAnterior.length;
  const comensalesMes = reservasMes.reduce((s, r) => s + r.personas, 0);
  const cancelacionesMes = reservasMes.filter(r => r.estado === 'cancelada').length;
  const noShowsMes = reservasMes.filter(r => r.estado === 'no-show').length;
  const tasaCancelacion = totalMes > 0 ? Math.round((cancelacionesMes / totalMes) * 100) : 0;
  const tasaOcupacion = useMemo(() => {
    const activas = reservasMes.filter(r => r.estado !== 'cancelada' && r.estado !== 'no-show').length;
    const slotsDisponibles = MESAS.length * 14;
    return Math.round((activas / slotsDisponibles) * 100);
  }, [reservasMes]);

  // Datos ultimos 30 dias
  const datosDias = useMemo(() => {
    const arr = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(hoy);
      d.setDate(d.getDate() - i);
      const fechaStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
      const reservasDia = reservas.filter(r => r.fecha === fechaStr && r.estado !== 'cancelada');
      arr.push({
        fecha: label,
        almuerzo: reservasDia.filter(r => r.hora <= '16:30').length,
        cena: reservasDia.filter(r => r.hora >= '20:00').length,
      });
    }
    return arr;
  }, [reservas]);

  // Distribución por hora
  const datosHoras = useMemo(() => {
    const TODAS = ['13:00','13:30','14:00','14:30','15:00','15:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30'];
    return TODAS.map(hora => ({
      hora,
      reservas: reservas.filter(r => r.hora === hora && r.estado !== 'cancelada' && r.estado !== 'no-show').length,
    }));
  }, [reservas]);

  // Distribución por zona
  const datosZonas = useMemo(() => {
    const zonas = ['Ventana', 'Centro', 'Interior', 'Privado', 'Barra', 'Terraza'];
    return zonas.map(zona => ({
      name: zona,
      value: reservas.filter(r => r.zona === zona && r.estado !== 'cancelada').length,
    })).filter(z => z.value > 0);
  }, [reservas]);

  // Distribución por personas
  const datosPersonas = useMemo(() => {
    const grupos = [
      { label: '1-2', min: 1, max: 2 },
      { label: '3-4', min: 3, max: 4 },
      { label: '5-6', min: 5, max: 6 },
      { label: '7+', min: 7, max: 99 },
    ];
    return grupos.map(g => ({
      name: g.label,
      value: reservas.filter(r => r.personas >= g.min && r.personas <= g.max && r.estado !== 'cancelada').length,
    }));
  }, [reservas]);

  // Reservas online vs teléfono (simulado)
  const datosCanal = [
    { canal: 'Online', reservas: Math.round(totalMes * 0.68) },
    { canal: 'Teléfono', reservas: Math.round(totalMes * 0.32) },
  ];

  const variacionMes = totalMesAnterior > 0
    ? Math.round(((totalMes - totalMesAnterior) / totalMesAnterior) * 100)
    : 0;

  return (
    <div className="space-y-6 pb-6">
      {/* KPIs del mes */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          titulo="Reservas este mes"
          valor={totalMes}
          subtitulo={`${variacionMes >= 0 ? '+' : ''}${variacionMes}% vs mes anterior`}
        />
        <KpiCard
          titulo="Comensales totales"
          valor={comensalesMes}
          subtitulo="personas este mes"
          color="#22C55E"
        />
        <KpiCard
          titulo="Tasa ocupación"
          valor={`${tasaOcupacion}%`}
          subtitulo="de mesas-hora ocupadas"
          color="#3B82F6"
        />
        <KpiCard
          titulo="Cancelaciones"
          valor={cancelacionesMes}
          subtitulo={`${tasaCancelacion}% de tasa`}
          color="#EF4444"
        />
        <KpiCard
          titulo="No-shows"
          valor={noShowsMes}
          subtitulo={`${totalMes > 0 ? Math.round((noShowsMes / totalMes) * 100) : 0}% de tasa`}
          color="#F97316"
        />
      </div>

      {/* Reservas últimos 30 días */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
        <h3 className="font-sans text-sm font-medium text-stone-300 mb-4">Reservas por día — últimos 30 días</h3>
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosDias} barGap={2}>
              <XAxis
                dataKey="fecha"
                tick={{ fill: '#57534E', fontSize: 9 }}
                tickLine={false}
                axisLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fill: '#57534E', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={24}
              />
              <Tooltip
                {...tooltipStyle}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(value: any, name: any) => [value, name === 'almuerzo' ? 'Almuerzo' : 'Cena']}
              />
              <Bar dataKey="almuerzo" stackId="a" fill="#3B82F6" radius={[0, 0, 0, 0]} />
              <Bar dataKey="cena" stackId="a" fill="#7C3AED" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-blue-500" /><span className="font-sans text-[10px] text-stone-500">Almuerzo</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-violet-600" /><span className="font-sans text-[10px] text-stone-500">Cena</span></div>
        </div>
      </div>

      {/* Distribución por hora */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
        <h3 className="font-sans text-sm font-medium text-stone-300 mb-4">Reservas por franja horaria</h3>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosHoras} layout="vertical">
              <XAxis
                type="number"
                tick={{ fill: '#57534E', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey="hora"
                type="category"
                tick={{ fill: '#78716C', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={40}
              />
              <Tooltip {...tooltipStyle} // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(v: any) => [v, 'Reservas']} />
              <Bar dataKey="reservas" radius={[0, 4, 4, 0]}>
                {datosHoras.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.hora >= '20:00' ? '#D4A853' : '#B8912F'}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Donuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Por zona */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <h3 className="font-sans text-sm font-medium text-stone-300 mb-4">Reservas por zona</h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={datosZonas}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {datosZonas.map((_, i) => (
                    <Cell key={i} fill={COLORES_ZONA[i % COLORES_ZONA.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle.contentStyle}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(v: any, name: any) => [v, name]}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span style={{ color: '#78716C', fontSize: '11px' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Por personas */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
          <h3 className="font-sans text-sm font-medium text-stone-300 mb-4">Reservas por número de personas</h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={datosPersonas}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {datosPersonas.map((_, i) => (
                    <Cell key={i} fill={COLORES_PERSONAS[i % COLORES_PERSONAS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle.contentStyle}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(v: any, name: any) => [v, `${name} personas`]}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span style={{ color: '#78716C', fontSize: '11px' }}>{value} personas</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Métricas de rendimiento */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
        <h3 className="font-sans text-sm font-medium text-stone-300 mb-6">Métricas de rendimiento</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Antelación media reserva', valor: '3.2 días' },
              { label: 'Tasa de confirmación', valor: `${totalMes > 0 ? Math.round(((totalMes - cancelacionesMes) / totalMes) * 100) : 0}%` },
              { label: 'Clientes recurrentes', valor: '34%' },
              { label: 'Duración media sesión', valor: '87 min' },
            ].map(({ label, valor }) => (
              <div key={label} className="bg-stone-800/50 rounded-xl p-4">
                <p className="font-sans text-[10px] uppercase tracking-widest text-stone-600 mb-2">{label}</p>
                <p className="font-serif text-2xl text-[#D4A853]">{valor}</p>
              </div>
            ))}
          </div>

          <div>
            <p className="font-sans text-xs uppercase tracking-widest text-stone-600 mb-3">Canal de reserva</p>
            <div style={{ height: 120 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={datosCanal} layout="vertical">
                  <XAxis type="number" tick={{ fill: '#57534E', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis dataKey="canal" type="category" tick={{ fill: '#78716C', fontSize: 11 }} tickLine={false} axisLine={false} width={64} />
                  <Tooltip {...tooltipStyle} // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(v: any) => [v, 'Reservas']} />
                  <Bar dataKey="reservas" fill="#D4A853" radius={[0, 4, 4, 0]} fillOpacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
