import { ChartData, ChartOptions } from 'chart.js';
import { LecturaCarga } from '../../../core/api/ordenes.models';

/** Una pestaña de gráficos: qué variable de la lectura muestra, su unidad y su color. */
export interface Grafico {
  titulo: string;
  campo: keyof Omit<LecturaCarga, 'fecha'>;
  unidad: string;
  color: string;
}

export const GRAFICOS: Grafico[] = [
  { titulo: 'Masa acumulada', campo: 'masaAcumulada', unidad: 'kg', color: '#3b82f6' },
  { titulo: 'Temperatura', campo: 'temperatura', unidad: '°C', color: '#ef6c00' },
  { titulo: 'Densidad', campo: 'densidad', unidad: '', color: '#7c3aed' },
  { titulo: 'Caudal', campo: 'caudal', unidad: 'kg/h', color: '#0891b2' },
];

/** "2026-12-15T08:10:05" → "08:10:05". Las lecturas van cada 10 s parejos: alcanza con la hora como etiqueta. */
export function horaDeLectura(fecha: string): string {
  return fecha.slice(11, 19);
}

/**
 * Datos de un gráfico de línea: la variable en el tiempo. El de masa suma una línea punteada con el preset,
 * para ver cuánto falta para llenar.
 */
export function datosDelGrafico(
  grafico: Grafico,
  lecturas: LecturaCarga[],
  preset: number,
): ChartData<'line'> {
  const etiquetas = lecturas.map((l) => horaDeLectura(l.fecha));
  const datos: ChartData<'line'> = {
    labels: etiquetas,
    datasets: [
      {
        label: grafico.unidad ? `${grafico.titulo} (${grafico.unidad})` : grafico.titulo,
        data: lecturas.map((l) => l[grafico.campo]),
        borderColor: grafico.color,
        backgroundColor: grafico.color,
        pointRadius: 2,
        tension: 0.2,
      },
    ],
  };
  if (grafico.campo === 'masaAcumulada') {
    datos.datasets.push({
      label: 'Preset (kg)',
      data: etiquetas.map(() => preset),
      borderColor: '#94a3b8',
      borderDash: [6, 4],
      pointRadius: 0,
    });
  }
  return datos;
}

export const OPCIONES_GRAFICO: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  // Números del eje y del tooltip como en el resto de la app: 10.000 y 0,544
  locale: 'es-AR',
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { position: 'bottom' } },
  scales: { x: { ticks: { maxTicksLimit: 8 } } },
};
