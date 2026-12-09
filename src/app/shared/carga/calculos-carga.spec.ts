import {
  DatosCarga,
  etaSegundos,
  formatearDuracion,
  segundosTranscurridos,
} from './calculos-carga';

const cargando = (cambios: Partial<DatosCarga> = {}): DatosCarga => ({
  estado: 2,
  preset: 10000,
  ultimaMasaAcumulada: 4000,
  ultimoCaudal: 3600,
  fechaInicioCarga: '2026-12-15T08:00:00',
  ...cambios,
});

describe('etaSegundos', () => {
  it('calcula lo que falta dividido el caudal en kg/h', () => {
    // Faltan 6000 kg a 3600 kg/h → 1,666 h = 6000 s
    expect(etaSegundos(cargando())).toBe(6000);
  });

  it('es 0 si la masa ya llegó o pasó el preset', () => {
    expect(etaSegundos(cargando({ ultimaMasaAcumulada: 10000 }))).toBe(0);
    expect(etaSegundos(cargando({ ultimaMasaAcumulada: 10050 }))).toBe(0);
  });

  it('es null sin lecturas o con caudal 0', () => {
    expect(etaSegundos(cargando({ ultimaMasaAcumulada: null, ultimoCaudal: null }))).toBeNull();
    expect(etaSegundos(cargando({ ultimoCaudal: 0 }))).toBeNull();
  });

  it('es null fuera del estado 2', () => {
    expect(etaSegundos(cargando({ estado: 3 }))).toBeNull();
    expect(etaSegundos(cargando({ estado: 4 }))).toBeNull();
  });
});

describe('segundosTranscurridos', () => {
  const inicio = new Date('2026-12-15T08:00:00').getTime();

  it('cuenta desde la primera lectura', () => {
    expect(segundosTranscurridos(cargando(), inicio + 125_000)).toBe(125);
  });

  it('es null fuera del estado 2 o sin inicio de carga', () => {
    expect(segundosTranscurridos(cargando({ estado: 3 }), inicio + 1000)).toBeNull();
    expect(segundosTranscurridos(cargando({ fechaInicioCarga: null }), inicio)).toBeNull();
  });

  it('no da negativo si el reloj del navegador va atrasado', () => {
    expect(segundosTranscurridos(cargando(), inicio - 5000)).toBe(0);
  });
});

describe('formatearDuracion', () => {
  it('muestra h:mm:ss', () => {
    expect(formatearDuracion(3725)).toBe('1:02:05');
    expect(formatearDuracion(0)).toBe('0:00:00');
  });

  it('muestra una raya si no hay dato', () => {
    expect(formatearDuracion(null)).toBe('—');
  });
});
