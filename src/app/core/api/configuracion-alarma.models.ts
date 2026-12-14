/** Configuración de la alarma de temperatura (GET /configuracion/alarma). */
export interface ConfiguracionAlarma {
  /** °C: una lectura por encima de este valor dispara la alarma. */
  umbral: number;
  destinatarios: string[];
  /** null si nunca se cambió desde el sistema (valores iniciales del servidor). */
  usuarioModificacion: string | null;
  fechaModificacion: string | null;
}

/** Lo que se manda al guardar (PUT): sin los datos de auditoría, que los completa el back. */
export interface ConfiguracionAlarmaPedido {
  umbral: number;
  destinatarios: string[];
}
