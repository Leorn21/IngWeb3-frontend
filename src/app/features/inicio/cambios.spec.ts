import { OrdenListado } from '../../core/api/ordenes.models';
import { cambiaElInicio } from './cambios';

const orden = (numeroOrden: number, estado: number) => ({ numeroOrden, estado }) as OrdenListado;

describe('cambiaElInicio', () => {
  it('una orden que no se había visto cambia el inicio', () => {
    expect(cambiaElInicio(new Map(), orden(1001, 1))).toBe(true);
  });

  it('otra lectura de la misma orden, en el mismo estado, no cambia nada', () => {
    const conocidas = new Map<number, number>();
    cambiaElInicio(conocidas, orden(1001, 2));
    expect(cambiaElInicio(conocidas, orden(1001, 2))).toBe(false);
  });

  it('un cambio de estado cambia el inicio', () => {
    const conocidas = new Map<number, number>();
    cambiaElInicio(conocidas, orden(1001, 2));
    expect(cambiaElInicio(conocidas, orden(1001, 3))).toBe(true);
  });

  it('recuerda cada orden por separado', () => {
    const conocidas = new Map<number, number>();
    cambiaElInicio(conocidas, orden(1001, 2));
    expect(cambiaElInicio(conocidas, orden(1002, 2))).toBe(true);
    expect(cambiaElInicio(conocidas, orden(1001, 2))).toBe(false);
  });
});
