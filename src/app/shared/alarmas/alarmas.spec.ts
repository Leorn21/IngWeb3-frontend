import { Alarma } from '../../core/api/alarmas.models';
import {
  alarmasDeLaOrden,
  estadoAlarmaDeTexto,
  textoAvisoAlarma,
  textoEstadoAlarma,
} from './alarmas';

const alarma = (cambios: Partial<Alarma> = {}): Alarma => ({
  id: 1,
  numeroOrden: 1001,
  temperatura: 55.5,
  masaAcumulada: 2000,
  densidad: 0.54,
  caudal: 3000,
  fecha: '2026-12-11T12:00:51',
  estado: 'PENDIENTE',
  usuarioAcepto: null,
  fechaAceptacion: null,
  observacion: null,
  ...cambios,
});

describe('alarmas', () => {
  it('textoEstadoAlarma traduce el estado', () => {
    expect(textoEstadoAlarma('PENDIENTE')).toBe('Pendiente');
    expect(textoEstadoAlarma('ACEPTADA')).toBe('Aceptada');
  });

  it('estadoAlarmaDeTexto acepta mayúsculas o minúsculas y descarta el resto', () => {
    expect(estadoAlarmaDeTexto('pendiente')).toBe('PENDIENTE');
    expect(estadoAlarmaDeTexto('ACEPTADA')).toBe('ACEPTADA');
    expect(estadoAlarmaDeTexto('otra')).toBeNull();
    expect(estadoAlarmaDeTexto(undefined)).toBeNull();
  });

  it('alarmasDeLaOrden deja solo las de ese número (el back busca por parte del número)', () => {
    const lista = [
      alarma({ id: 1, numeroOrden: 100 }),
      alarma({ id: 2, numeroOrden: 1001 }),
      alarma({ id: 3, numeroOrden: 2100 }),
      alarma({ id: 4, numeroOrden: 100 }),
    ];
    expect(alarmasDeLaOrden(lista, 100).map((a) => a.id)).toEqual([1, 4]);
  });

  it('textoAvisoAlarma muestra la orden y la temperatura con coma decimal', () => {
    expect(textoAvisoAlarma(alarma())).toBe('Alarma de temperatura en la orden 1001: 55,5 °C');
  });
});
