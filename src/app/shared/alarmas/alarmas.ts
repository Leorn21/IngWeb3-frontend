import { Alarma, EstadoAlarma } from '../../core/api/alarmas.models';

export const ESTADOS_ALARMA: { valor: EstadoAlarma; texto: string }[] = [
  { valor: 'PENDIENTE', texto: 'Pendiente' },
  { valor: 'ACEPTADA', texto: 'Aceptada' },
];

/** Largo máximo de la observación al aceptar (el back responde 400 si se pasa). */
export const LARGO_MAXIMO_OBSERVACION = 200;

/** "PENDIENTE" → "Pendiente". El color va con la clase `estado-alarma alarma-PENDIENTE`. */
export function textoEstadoAlarma(estado: EstadoAlarma): string {
  return ESTADOS_ALARMA.find((e) => e.valor === estado)?.texto ?? estado;
}

/** Valor del query param ?estado= → filtro (cualquier otro texto = todas). */
export function estadoAlarmaDeTexto(valor: string | null | undefined): EstadoAlarma | null {
  const estado = valor?.toUpperCase();
  return ESTADOS_ALARMA.some((e) => e.valor === estado) ? (estado as EstadoAlarma) : null;
}

/**
 * Alarmas de una orden. El filtro numeroOrden del back busca por parte del número (como el monitor): pidiendo
 * la 100 también vienen la 1001 o la 2100, así que en el detalle se dejan solo las de esa orden.
 */
export function alarmasDeLaOrden(alarmas: Alarma[], numeroOrden: number): Alarma[] {
  return alarmas.filter((a) => a.numeroOrden === numeroOrden);
}

/** Texto del aviso que aparece cuando llega una alarma nueva por WebSocket. */
export function textoAvisoAlarma(alarma: Alarma): string {
  const temperatura = alarma.temperatura.toLocaleString('es-AR', { maximumFractionDigits: 1 });
  return `Alarma de temperatura en la orden ${alarma.numeroOrden}: ${temperatura} °C`;
}
