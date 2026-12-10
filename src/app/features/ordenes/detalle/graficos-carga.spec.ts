import { LecturaCarga } from '../../../core/api/ordenes.models';
import { datosDelGrafico, GRAFICOS, horaDeLectura } from './graficos-carga';

const lecturas: LecturaCarga[] = [
  {
    fecha: '2026-12-15T08:10:00',
    masaAcumulada: 1000,
    densidad: 0.54,
    temperatura: 18,
    caudal: 3000,
  },
  {
    fecha: '2026-12-15T08:10:10',
    masaAcumulada: 1900,
    densidad: 0.541,
    temperatura: 18.3,
    caudal: 3100,
  },
];
const grafico = (titulo: string) => GRAFICOS.find((g) => g.titulo === titulo)!;

describe('gráficos de la carga', () => {
  it('usa la hora de cada lectura como etiqueta', () => {
    expect(horaDeLectura('2026-12-15T08:10:05')).toBe('08:10:05');
    expect(datosDelGrafico(grafico('Temperatura'), lecturas, 10000).labels).toEqual([
      '08:10:00',
      '08:10:10',
    ]);
  });

  it('cada gráfico toma su variable y la unidad va en la leyenda', () => {
    const caudal = datosDelGrafico(grafico('Caudal'), lecturas, 10000);
    expect(caudal.datasets).toHaveLength(1);
    expect(caudal.datasets[0].data).toEqual([3000, 3100]);
    expect(caudal.datasets[0].label).toBe('Caudal (kg/h)');
  });

  it('el de masa suma la línea del preset', () => {
    const masa = datosDelGrafico(grafico('Masa acumulada'), lecturas, 10000);
    expect(masa.datasets).toHaveLength(2);
    expect(masa.datasets[1].data).toEqual([10000, 10000]);
  });
});
