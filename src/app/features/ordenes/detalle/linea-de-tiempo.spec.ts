import { OrdenDetalle } from '../../../core/api/ordenes.models';
import { lineaDeTiempo } from './linea-de-tiempo';

const orden = (cambios: Partial<OrdenDetalle> = {}): OrdenDetalle => ({
  numeroOrden: 1001,
  codigoExterno: null,
  estado: 2,
  camion: { patente: 'AB123CD', descripcion: null, codigoExterno: null, cisternas: [] },
  chofer: { nombre: 'Juan', apellido: 'Pérez', documento: null, codigoExterno: null },
  cliente: { razonSocial: 'Refinor SRL', contacto: null, codigoExterno: null },
  producto: { nombre: 'Propano', descripcion: null, codigoExterno: null },
  preset: 10000,
  tara: 8500,
  pesajeFinal: null,
  fechaCargaPrevista: '2026-12-15T08:00:00',
  fechaRecepcion: '2026-12-14T17:00:00',
  fechaPesajeInicial: '2026-12-15T08:05:00',
  fechaInicioCarga: '2026-12-15T08:10:00',
  fechaFinCarga: '2026-12-15T08:15:30',
  fechaPesajeFinal: null,
  ultimaMasaAcumulada: 5500,
  ultimaDensidad: 0.544,
  ultimaTemperatura: 19,
  ultimoCaudal: 3200,
  fechaUltimoDato: '2026-12-15T08:15:30',
  historial: [
    {
      estadoAnterior: null,
      estadoNuevo: 1,
      fecha: '2026-12-14T17:00:00',
      usuario: 'operador',
      observaciones: null,
    },
    {
      estadoAnterior: 1,
      estadoNuevo: 2,
      fecha: '2026-12-15T08:05:00',
      usuario: 'admin',
      observaciones: null,
    },
  ],
  ...cambios,
});

describe('lineaDeTiempo', () => {
  it('muestra quién hizo cada cambio de estado y que la carga la marca el caudalímetro', () => {
    const eventos = lineaDeTiempo(orden());
    expect(eventos.map((e) => e.quien)).toEqual([
      'operador',
      'admin',
      'caudalímetro',
      null,
      null,
      null,
    ]);
  });

  it('no muestra el fin de carga mientras la orden sigue cargando', () => {
    const finDeCarga = lineaDeTiempo(orden())[3];
    expect(finDeCarga).toEqual({ titulo: 'Fin de carga', fecha: null, quien: null });
  });

  it('con la orden cerrada muestra el fin de carga y el cierre', () => {
    const cerrada = orden({
      estado: 3,
      historial: [
        ...orden().historial,
        {
          estadoAnterior: 2,
          estadoNuevo: 3,
          fecha: '2026-12-15T08:20:00',
          usuario: 'operador',
          observaciones: null,
        },
      ],
    });
    const [, , , fin, cierre] = lineaDeTiempo(cerrada);
    expect(fin.fecha).toBe('2026-12-15T08:15:30');
    expect(cierre).toEqual({
      titulo: 'Cierre de la orden',
      fecha: '2026-12-15T08:20:00',
      quien: 'operador',
    });
  });

  it('sin lecturas, el inicio de carga queda pendiente', () => {
    const inicio = lineaDeTiempo(orden({ fechaInicioCarga: null }))[2];
    expect(inicio).toEqual({ titulo: 'Inicio de carga', fecha: null, quien: null });
  });
});
