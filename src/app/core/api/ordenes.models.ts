/**
 * Fila del monitor: elemento de GET /api/v1/ordenes (OrdenListadoResponse del backend). Las fechas llegan
 * sin zona horaria (LocalDateTime), en hora de Argentina. Los últimos valores son null hasta la primera
 * lectura y la patente es null si el camión vino solo con código externo. alarmaPendiente: la orden tiene una
 * alarma de temperatura sin aceptar (Final 07).
 */
export interface OrdenListado {
  numeroOrden: number;
  estado: number;
  patente: string | null;
  preset: number;
  ultimaMasaAcumulada: number | null;
  ultimaTemperatura: number | null;
  ultimaDensidad: number | null;
  ultimoCaudal: number | null;
  fechaInicioCarga: string | null;
  fechaUltimoDato: string | null;
  fechaRecepcion: string;
  fechaCargaPrevista: string;
  alarmaPendiente: boolean;
}

/** Página de Spring Data serializada como DTO: {content, page}. */
/** Cantidad de órdenes en un estado (página de inicio). */
export interface CantidadPorEstado {
  estado: number;
  cantidad: number;
}

export interface Pagina<T> {
  content: T[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

/**
 * Parámetros del listado. null = sin ese filtro. `numeroOrden`: parte del número (solo dígitos).
 * `desde` y `hasta`: días de la carga prevista (yyyy-MM-dd), los dos incluidos.
 * `sort` va como `campo,asc` o `campo,desc`; null = orden por defecto del back.
 */
export interface FiltroOrdenes {
  estado: number | null;
  numeroOrden: string | null;
  desde: string | null;
  hasta: string | null;
  page: number;
  size: number;
  sort: string | null;
}

/** Un cambio de estado del historial (orden_estado_log): quién lo hizo y cuándo. */
export interface CambioEstado {
  estadoAnterior: number | null;
  estadoNuevo: number;
  fecha: string;
  usuario: string;
  observaciones: string | null;
}

/**
 * Detalle de una orden: GET /api/v1/ordenes/{numeroOrden} (OrdenDetalleResponse). No trae la contraseña de
 * activación. Las fechas de cada evento son null hasta que el evento ocurre.
 */
export interface OrdenDetalle {
  numeroOrden: number;
  codigoExterno: string | null;
  estado: number;
  camion: {
    patente: string | null;
    descripcion: string | null;
    codigoExterno: string | null;
    cisternas: { nombre: string; capacidadLitros: number }[];
  };
  chofer: {
    nombre: string;
    apellido: string;
    documento: string | null;
    codigoExterno: string | null;
  };
  cliente: { razonSocial: string; contacto: string | null; codigoExterno: string | null };
  producto: { nombre: string; descripcion: string | null; codigoExterno: string | null };
  preset: number;
  tara: number | null;
  pesajeFinal: number | null;
  fechaCargaPrevista: string;
  fechaRecepcion: string;
  fechaPesajeInicial: string | null;
  fechaInicioCarga: string | null;
  fechaFinCarga: string | null;
  fechaPesajeFinal: string | null;
  ultimaMasaAcumulada: number | null;
  ultimaDensidad: number | null;
  ultimaTemperatura: number | null;
  ultimoCaudal: number | null;
  fechaUltimoDato: string | null;
  historial: CambioEstado[];
}

/** Lectura guardada en detalle_carga: GET /api/v1/ordenes/{numeroOrden}/detalles. */
export interface LecturaCarga {
  fecha: string;
  masaAcumulada: number;
  densidad: number;
  temperatura: number;
  caudal: number;
}

/**
 * Conciliación de una orden finalizada: GET /api/v1/ordenes/{numeroOrden}/conciliacion. Masas en kg,
 * temperatura en °C y caudal en kg/h. Los promedios son null si no quedaron lecturas guardadas.
 */
export interface Conciliacion {
  numeroOrden: number;
  pesajeInicial: number;
  pesajeFinal: number;
  /** Masa que midió el caudalímetro. */
  productoCargado: number;
  /** pesajeFinal − pesajeInicial. */
  netoPorBalanza: number;
  /** netoPorBalanza − productoCargado: positiva si la balanza pesó más de lo que midió el caudalímetro. */
  diferenciaBalanzaCaudalimetro: number;
  promedioTemperatura: number | null;
  promedioDensidad: number | null;
  promedioCaudal: number | null;
}
