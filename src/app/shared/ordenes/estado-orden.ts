import { Pipe, PipeTransform } from '@angular/core';

/** Estados de la orden (Constants.ESTADO_... del backend). */
export const ESTADO_PENDIENTE_PESAJE_INICIAL = 1;
export const ESTADO_CON_PESAJE_INICIAL = 2;
export const ESTADO_CERRADA_PARA_CARGA = 3;
export const ESTADO_FINALIZADA = 4;

export const ESTADOS_ORDEN = [
  { valor: ESTADO_PENDIENTE_PESAJE_INICIAL, texto: 'Pendiente de pesaje inicial' },
  { valor: ESTADO_CON_PESAJE_INICIAL, texto: 'Con pesaje inicial' },
  { valor: ESTADO_CERRADA_PARA_CARGA, texto: 'Cerrada para carga' },
  { valor: ESTADO_FINALIZADA, texto: 'Finalizada' },
];

export function textoEstado(estado: number): string {
  return ESTADOS_ORDEN.find((e) => e.valor === estado)?.texto ?? `Estado ${estado}`;
}

/** `{{ orden.estado | estadoOrden }}` → texto del estado. El color va con la clase `estado-orden estado-N`. */
@Pipe({ name: 'estadoOrden' })
export class EstadoOrdenPipe implements PipeTransform {
  transform(estado: number): string {
    return textoEstado(estado);
  }
}
