import { FiltroOrdenes, LecturaCarga, OrdenDetalle, OrdenListado } from '../../core/api/ordenes.models';
import { cambioEnDetalle, cambioEnMonitor, cumpleFiltro } from './tiempo-real';

const fila = (cambios: Partial<OrdenListado> = {}): OrdenListado => ({
  numeroOrden: 1001,
  estado: 2,
  patente: 'AB123CD',
  preset: 10000,
  ultimaMasaAcumulada: 1000,
  ultimaTemperatura: 18,
  ultimaDensidad: 0.54,
  ultimoCaudal: 3000,
  fechaInicioCarga: '2026-12-15T08:10:00',
  fechaUltimoDato: '2026-12-15T08:10:00',
  fechaRecepcion: '2026-12-14T17:00:00',
  fechaCargaPrevista: '2026-12-15T08:00:00',
  alarmaPendiente: false,
  ...cambios,
});

const filtro = (cambios: Partial<FiltroOrdenes> = {}): FiltroOrdenes => ({
  estado: null,
  numeroOrden: null,
  desde: null,
  hasta: null,
  page: 0,
  size: 20,
  sort: null,
  ...cambios,
});

const sinFueraDePagina = new Map<number, number>();

describe('cumpleFiltro', () => {
  it('sin filtros cumple siempre', () => {
    expect(cumpleFiltro(fila(), filtro())).toBe(true);
  });

  it('filtra por estado, parte del número y días de la carga prevista (incluidos)', () => {
    expect(cumpleFiltro(fila(), filtro({ estado: 3 }))).toBe(false);
    expect(cumpleFiltro(fila(), filtro({ numeroOrden: '00' }))).toBe(true);
    expect(cumpleFiltro(fila(), filtro({ numeroOrden: '99' }))).toBe(false);
    expect(cumpleFiltro(fila(), filtro({ desde: '2026-12-15', hasta: '2026-12-15' }))).toBe(true);
    expect(cumpleFiltro(fila(), filtro({ desde: '2026-12-16' }))).toBe(false);
  });
});

describe('cambioEnMonitor', () => {
  it('una lectura de una orden de la página reemplaza solo esa fila', () => {
    const otra = fila({ numeroOrden: 1002 });
    const nueva = fila({ ultimaMasaAcumulada: 2000 });
    const cambio = cambioEnMonitor([fila(), otra], nueva, filtro(), sinFueraDePagina);
    expect(cambio).toEqual({ accion: 'actualizar', filas: [nueva, otra] });
  });

  it('una orden nueva que cumple el filtro recarga la página', () => {
    const cambio = cambioEnMonitor([fila()], fila({ numeroOrden: 2000, estado: 1 }), filtro(), sinFueraDePagina);
    expect(cambio.accion).toBe('recargar');
  });

  it('una orden que no cumple el filtro se ignora', () => {
    const cambio = cambioEnMonitor([], fila({ estado: 3 }), filtro({ estado: 2 }), sinFueraDePagina);
    expect(cambio.accion).toBe('ignorar');
  });

  it('una fila que deja de cumplir el filtro (cambió de estado) recarga la página', () => {
    const cambio = cambioEnMonitor([fila()], fila({ estado: 3 }), filtro({ estado: 2 }), sinFueraDePagina);
    expect(cambio.accion).toBe('recargar');
  });

  it('un cambio de estado ordenando por estado recarga (la fila cambia de lugar)', () => {
    const cambio = cambioEnMonitor([fila()], fila({ estado: 3 }), filtro({ sort: 'estado,asc' }), sinFueraDePagina);
    expect(cambio.accion).toBe('recargar');
  });

  it('una orden que ya se sabe que está en otra página no recarga por cada lectura', () => {
    const fuera = new Map([[2000, 2]]);
    expect(cambioEnMonitor([fila()], fila({ numeroOrden: 2000 }), filtro(), fuera).accion).toBe('ignorar');
    // Si cambia de estado puede cambiar de lugar: vuelve a recargar
    expect(cambioEnMonitor([fila()], fila({ numeroOrden: 2000, estado: 3 }), filtro(), fuera).accion).toBe(
      'recargar',
    );
  });
});

describe('cambioEnDetalle', () => {
  const detalle = {
    numeroOrden: 1001,
    estado: 2,
    ultimaMasaAcumulada: 1000,
    fechaUltimoDato: '2026-12-15T08:10:00',
  } as OrdenDetalle;
  const lecturas: LecturaCarga[] = [
    { fecha: '2026-12-15T08:10:00', masaAcumulada: 1000, densidad: 0.54, temperatura: 18, caudal: 3000 },
  ];

  it('ignora las órdenes que no son la abierta', () => {
    expect(cambioEnDetalle(detalle, lecturas, fila({ numeroOrden: 2000 })).accion).toBe('ignorar');
  });

  it('si cambió de estado recarga (la línea de tiempo necesita quién hizo el paso)', () => {
    expect(cambioEnDetalle(detalle, lecturas, fila({ estado: 3 })).accion).toBe('recargar');
  });

  it('una lectura nueva actualiza los últimos valores y suma un punto a los gráficos', () => {
    const cambio = cambioEnDetalle(
      detalle,
      lecturas,
      fila({ ultimaMasaAcumulada: 1010, fechaUltimoDato: '2026-12-15T08:10:01' }),
    );
    if (cambio.accion !== 'actualizar') {
      throw new Error('se esperaba actualizar');
    }
    expect(cambio.detalle.ultimaMasaAcumulada).toBe(1010);
    expect(cambio.lecturas).toHaveLength(2);
    expect(cambio.lecturas[1]).toEqual({
      fecha: '2026-12-15T08:10:01',
      masaAcumulada: 1010,
      densidad: 0.54,
      temperatura: 18,
      caudal: 3000,
    });
  });

  it('no repite una lectura que ya está en los gráficos', () => {
    const cambio = cambioEnDetalle(detalle, lecturas, fila());
    expect(cambio.accion === 'actualizar' && cambio.lecturas).toHaveLength(1);
  });
});
