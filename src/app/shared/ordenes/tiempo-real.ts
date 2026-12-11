import { FiltroOrdenes, LecturaCarga, OrdenDetalle, OrdenListado } from '../../core/api/ordenes.models';

/**
 * Qué hace el monitor con una orden que llegó por WebSocket:
 * - `actualizar`: la orden está en la página → se reemplaza su fila (las demás no cambian).
 * - `recargar`: la página puede cambiar (orden nueva que cumple el filtro, una fila que dejó de cumplirlo o que
 *   cambió de estado ordenando por estado) → se vuelve a pedir la página al back, que resuelve filtro y orden.
 * - `ignorar`: la orden no tiene que ver con lo que se está mirando.
 */
export type CambioMonitor =
  | { accion: 'actualizar'; filas: OrdenListado[] }
  | { accion: 'recargar' }
  | { accion: 'ignorar' };

/** Mismo criterio que el back: estado igual, número que contiene el texto y día de la carga prevista en el rango. */
export function cumpleFiltro(orden: OrdenListado, filtro: FiltroOrdenes): boolean {
  const dia = orden.fechaCargaPrevista.slice(0, 10);
  return (
    (filtro.estado === null || orden.estado === filtro.estado) &&
    (filtro.numeroOrden === null || String(orden.numeroOrden).includes(filtro.numeroOrden)) &&
    (filtro.desde === null || dia >= filtro.desde) &&
    (filtro.hasta === null || dia <= filtro.hasta)
  );
}

/**
 * @param fueraDePagina órdenes que, después de recargar, siguieron sin aparecer en la página (número → estado).
 *   Una carga en otra página manda una lectura por segundo: sin esto, se recargaría la página cada vez.
 */
export function cambioEnMonitor(
  filas: OrdenListado[],
  orden: OrdenListado,
  filtro: FiltroOrdenes,
  fueraDePagina: ReadonlyMap<number, number>,
): CambioMonitor {
  const i = filas.findIndex((f) => f.numeroOrden === orden.numeroOrden);
  const cumple = cumpleFiltro(orden, filtro);

  if (i === -1) {
    const yaSabidaFuera = fueraDePagina.get(orden.numeroOrden) === orden.estado;
    return cumple && !yaSabidaFuera ? { accion: 'recargar' } : { accion: 'ignorar' };
  }
  const cambioDeLugar = filas[i].estado !== orden.estado && (filtro.sort ?? '').startsWith('estado');
  if (!cumple || cambioDeLugar) {
    return { accion: 'recargar' };
  }
  return { accion: 'actualizar', filas: filas.map((f, j) => (j === i ? orden : f)) };
}

/**
 * Qué hace el detalle con una orden que llegó por WebSocket:
 * - `ignorar`: es otra orden.
 * - `recargar`: cambió de estado → se vuelve a pedir el detalle (la línea de tiempo necesita quién hizo el paso).
 * - `actualizar`: misma orden y mismo estado (una lectura) → últimos valores nuevos y un punto más en los gráficos.
 */
export type CambioDetalle =
  | { accion: 'ignorar' }
  | { accion: 'recargar' }
  | { accion: 'actualizar'; detalle: OrdenDetalle; lecturas: LecturaCarga[] };

export function cambioEnDetalle(
  detalle: OrdenDetalle,
  lecturas: LecturaCarga[],
  orden: OrdenListado,
): CambioDetalle {
  if (orden.numeroOrden !== detalle.numeroOrden) {
    return { accion: 'ignorar' };
  }
  if (orden.estado !== detalle.estado) {
    return { accion: 'recargar' };
  }
  const actualizado: OrdenDetalle = {
    ...detalle,
    ultimaMasaAcumulada: orden.ultimaMasaAcumulada,
    ultimaTemperatura: orden.ultimaTemperatura,
    ultimaDensidad: orden.ultimaDensidad,
    ultimoCaudal: orden.ultimoCaudal,
    fechaUltimoDato: orden.fechaUltimoDato,
    fechaInicioCarga: orden.fechaInicioCarga,
  };
  return { accion: 'actualizar', detalle: actualizado, lecturas: sumarLectura(lecturas, orden) };
}

/**
 * Suma la lectura en vivo a los gráficos (una por segundo). No la repite si ya está: por ejemplo, la misma
 * lectura que el back guardó en detalle_carga y vino en la última consulta.
 */
function sumarLectura(lecturas: LecturaCarga[], orden: OrdenListado): LecturaCarga[] {
  const { fechaUltimoDato, ultimaMasaAcumulada, ultimaDensidad, ultimaTemperatura, ultimoCaudal } = orden;
  if (
    fechaUltimoDato === null ||
    ultimaMasaAcumulada === null ||
    ultimaDensidad === null ||
    ultimaTemperatura === null ||
    ultimoCaudal === null
  ) {
    return lecturas;
  }
  const ultima = lecturas.at(-1);
  if (ultima && ultima.fecha >= fechaUltimoDato) {
    return lecturas;
  }
  return [
    ...lecturas,
    {
      fecha: fechaUltimoDato,
      masaAcumulada: ultimaMasaAcumulada,
      densidad: ultimaDensidad,
      temperatura: ultimaTemperatura,
      caudal: ultimoCaudal,
    },
  ];
}
