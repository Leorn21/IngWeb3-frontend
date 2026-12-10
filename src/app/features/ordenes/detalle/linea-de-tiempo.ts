import { OrdenDetalle } from '../../../core/api/ordenes.models';
import {
  ESTADO_CERRADA_PARA_CARGA,
  ESTADO_CON_PESAJE_INICIAL,
  ESTADO_FINALIZADA,
  ESTADO_PENDIENTE_PESAJE_INICIAL,
} from '../../../shared/ordenes/estado-orden';

/** Un evento de la línea de tiempo. `fecha` null = todavía no ocurrió. `quien`: usuario o proceso. */
export interface EventoOrden {
  titulo: string;
  fecha: string | null;
  quien: string | null;
}

/**
 * Eventos de la orden en el orden en que ocurren. Los cambios de estado traen el usuario del historial
 * (orden_estado_log); el inicio y el fin de carga los marca el caudalímetro con sus lecturas. El fin de
 * carga se muestra recién con la orden cerrada: antes, la última lectura todavía puede cambiar.
 */
export function lineaDeTiempo(orden: OrdenDetalle): EventoOrden[] {
  const cambio = (estadoNuevo: number) =>
    orden.historial.find((h) => h.estadoNuevo === estadoNuevo);
  const cerrada = orden.estado >= ESTADO_CERRADA_PARA_CARGA;
  return [
    {
      titulo: 'Recepción desde SAP',
      fecha: orden.fechaRecepcion,
      quien: cambio(ESTADO_PENDIENTE_PESAJE_INICIAL)?.usuario ?? null,
    },
    {
      titulo: 'Pesaje inicial',
      fecha: orden.fechaPesajeInicial,
      quien: cambio(ESTADO_CON_PESAJE_INICIAL)?.usuario ?? null,
    },
    {
      titulo: 'Inicio de carga',
      fecha: orden.fechaInicioCarga,
      quien: orden.fechaInicioCarga ? 'caudalímetro' : null,
    },
    {
      titulo: 'Fin de carga',
      fecha: cerrada ? orden.fechaFinCarga : null,
      quien: cerrada && orden.fechaFinCarga ? 'caudalímetro' : null,
    },
    {
      titulo: 'Cierre de la orden',
      fecha: cambio(ESTADO_CERRADA_PARA_CARGA)?.fecha ?? null,
      quien: cambio(ESTADO_CERRADA_PARA_CARGA)?.usuario ?? null,
    },
    {
      titulo: 'Pesaje final',
      fecha: orden.fechaPesajeFinal,
      quien: cambio(ESTADO_FINALIZADA)?.usuario ?? null,
    },
  ];
}
