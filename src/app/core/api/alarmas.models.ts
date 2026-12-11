export type EstadoAlarma = 'PENDIENTE' | 'ACEPTADA';

/**
 * Alarma de temperatura: elemento de GET /api/v1/alarmas y mensaje de /topic/alarmas (AlarmaResponse del backend).
 * Lleva los valores de la lectura que la disparó. usuarioAcepto, fechaAceptacion y observacion son null mientras
 * está pendiente. Las fechas llegan sin zona horaria, en hora de Argentina.
 */
export interface Alarma {
  id: number;
  numeroOrden: number;
  temperatura: number;
  masaAcumulada: number;
  densidad: number;
  caudal: number;
  fecha: string;
  estado: EstadoAlarma;
  usuarioAcepto: string | null;
  fechaAceptacion: string | null;
  observacion: string | null;
}

/**
 * Parámetros del listado. null = sin ese filtro. `numeroOrden`: parte del número (solo dígitos), igual que el
 * monitor. `sort` va como `campo,asc` o `campo,desc` (fecha, temperatura, estado o fechaAceptacion); null = más
 * nuevas primero.
 */
export interface FiltroAlarmas {
  estado: EstadoAlarma | null;
  numeroOrden: string | null;
  page: number;
  size: number;
  sort: string | null;
}
