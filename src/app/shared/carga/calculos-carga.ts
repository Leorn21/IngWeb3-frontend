import { ESTADO_CON_PESAJE_INICIAL } from '../ordenes/estado-orden';

/** Datos de la orden que usan los cálculos (los tienen el listado y el detalle). */
export interface DatosCarga {
  estado: number;
  preset: number;
  ultimaMasaAcumulada: number | null;
  ultimoCaudal: number | null;
  fechaInicioCarga: string | null;
}

/**
 * ETA en segundos: lo que falta cargar dividido el caudal. El caudal está en kg/h, por eso × 3600.
 * Solo tiene sentido con la carga en curso (estado 2) y con una lectura con caudal > 0; si no, null.
 * Si la masa ya llegó al preset, 0.
 */
export function etaSegundos(orden: DatosCarga): number | null {
  const masa = orden.ultimaMasaAcumulada;
  const caudal = orden.ultimoCaudal;
  if (
    orden.estado !== ESTADO_CON_PESAJE_INICIAL ||
    masa === null ||
    caudal === null ||
    caudal <= 0
  ) {
    return null;
  }
  const faltan = orden.preset - masa;
  return faltan <= 0 ? 0 : Math.round((faltan / caudal) * 3600);
}

/**
 * Segundos desde el inicio de la carga (primera lectura válida). Solo en estado 2; si no, null.
 * La fecha llega sin zona (hora de Argentina) y `new Date` la toma como hora local del navegador.
 */
export function segundosTranscurridos(orden: DatosCarga, ahora: number): number | null {
  if (orden.estado !== ESTADO_CON_PESAJE_INICIAL || !orden.fechaInicioCarga) {
    return null;
  }
  return Math.max(0, Math.floor((ahora - new Date(orden.fechaInicioCarga).getTime()) / 1000));
}

/** 3725 → "1:02:05"; null → "—". */
export function formatearDuracion(segundos: number | null): string {
  if (segundos === null) {
    return '—';
  }
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = segundos % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
