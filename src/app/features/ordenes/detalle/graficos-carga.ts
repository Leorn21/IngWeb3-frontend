import { ChartData, ChartOptions } from 'chart.js';
import { LecturaCarga } from '../../../core/api/ordenes.models';
import { colorDelTema } from '../../../shared/tema/tema';

/** Una pestaña de gráficos: qué variable de la lectura muestra, su unidad y el token de su color (styles.scss). */
export interface Grafico {
  titulo: string;
  campo: keyof Omit<LecturaCarga, 'fecha'>;
  unidad: string;
  colorToken: string;
}

export const GRAFICOS: Grafico[] = [
  {
    titulo: 'Masa acumulada',
    campo: 'masaAcumulada',
    unidad: 'kg',
    colorToken: '--gl-grafico-masa',
  },
  {
    titulo: 'Temperatura',
    campo: 'temperatura',
    unidad: '°C',
    colorToken: '--gl-grafico-temperatura',
  },
  { titulo: 'Densidad', campo: 'densidad', unidad: '', colorToken: '--gl-grafico-densidad' },
  { titulo: 'Caudal', campo: 'caudal', unidad: 'kg/h', colorToken: '--gl-grafico-caudal' },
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
  const color = colorDelTema(grafico.colorToken);
  const datos: ChartData<'line'> = {
    labels: etiquetas,
    datasets: [
      {
        label: grafico.unidad ? `${grafico.titulo} (${grafico.unidad})` : grafico.titulo,
        data: lecturas.map((l) => l[grafico.campo]),
        borderColor: color,
        backgroundColor: color,
        pointRadius: 2,
        tension: 0.2,
      },
    ],
  };
  if (grafico.campo === 'masaAcumulada') {
    datos.datasets.push({
      label: 'Preset (kg)',
      data: etiquetas.map(() => preset),
      borderColor: colorDelTema('--gl-grafico-referencia'),
      borderDash: [6, 4],
      pointRadius: 0,
    });
  }
  return datos;
}

/** Opciones de los gráficos con los colores del tema actual (textos y grilla legibles en claro y en oscuro). */
export function opcionesDelGrafico(): ChartOptions<'line'> {
  const texto = colorDelTema('--mat-sys-on-surface-variant');
  const grilla = colorDelTema('--mat-sys-outline-variant');
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    // Números del eje y del tooltip como en el resto de la app: 10.000 y 0,544
    locale: 'es-AR',
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'bottom', labels: { color: texto } } },
    scales: {
      x: { ticks: { maxTicksLimit: 8, color: texto }, grid: { color: grilla } },
      y: { ticks: { color: texto }, grid: { color: grilla } },
    },
  };
}
