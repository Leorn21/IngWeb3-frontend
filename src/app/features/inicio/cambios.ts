import { OrdenListado } from '../../core/api/ordenes.models';

/**
 * Decide si una orden que llegó por WebSocket cambia lo que muestra el inicio (cantidades por estado y últimas
 * recibidas). Solo cambia si la orden es nueva para esta pantalla o cambió de estado; una lectura más de una orden
 * que ya se estaba cargando no cambia nada. `conocidas` guarda el último estado visto de cada orden.
 */
export function cambiaElInicio(conocidas: Map<number, number>, orden: OrdenListado): boolean {
  const anterior = conocidas.get(orden.numeroOrden);
  conocidas.set(orden.numeroOrden, orden.estado);
  return anterior !== orden.estado;
}
