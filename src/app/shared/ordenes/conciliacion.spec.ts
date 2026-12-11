import { porcentajeDiferencia, superaTolerancia } from './conciliacion';

const masas = (netoPorBalanza: number, diferenciaBalanzaCaudalimetro: number) => ({
  netoPorBalanza,
  diferenciaBalanzaCaudalimetro,
});

describe('conciliación', () => {
  it('calcula la diferencia como porcentaje del neto, con su signo', () => {
    expect(porcentajeDiferencia(masas(10000, 50))).toBe(0.5);
    expect(porcentajeDiferencia(masas(10000, -200))).toBe(-2);
  });

  it('acepta hasta el 1 % inclusive', () => {
    expect(superaTolerancia(masas(10000, 0))).toBe(false);
    expect(superaTolerancia(masas(10000, 100))).toBe(false);
    expect(superaTolerancia(masas(10000, -100))).toBe(false);
  });

  it('marca lo que pasa el 1 %, para más o para menos', () => {
    expect(superaTolerancia(masas(10000, 101))).toBe(true);
    expect(superaTolerancia(masas(10000, -101))).toBe(true);
  });

  it('sin neto positivo no hay porcentaje y queda marcada', () => {
    expect(porcentajeDiferencia(masas(0, -100))).toBeNull();
    expect(superaTolerancia(masas(0, -100))).toBe(true);
  });
});
