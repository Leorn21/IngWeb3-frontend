import { Conciliacion } from '../../core/api/ordenes.models';

/** Fragmento de la URL que lleva directo a la conciliación: /ordenes/N#conciliacion. */
export const ANCLA_CONCILIACION = 'conciliacion';

/** Diferencia aceptada entre balanza y caudalímetro, en % del neto por balanza. Si se supera, va en rojo. */
export const TOLERANCIA_PORCENTAJE = 1;

type Masas = Pick<Conciliacion, 'netoPorBalanza' | 'diferenciaBalanzaCaudalimetro'>;

/** Diferencia como % del neto por balanza, con su signo. null si el neto no es positivo. */
export function porcentajeDiferencia(c: Masas): number | null {
  return c.netoPorBalanza > 0 ? (c.diferenciaBalanzaCaudalimetro / c.netoPorBalanza) * 100 : null;
}

/** true si la diferencia, para más o para menos, pasa la tolerancia (o no se puede calcular). */
export function superaTolerancia(c: Masas): boolean {
  const porcentaje = porcentajeDiferencia(c);
  return porcentaje === null || Math.abs(porcentaje) > TOLERANCIA_PORCENTAJE;
}
