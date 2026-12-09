/**
 * Fila del monitor: elemento de GET /api/v1/ordenes (OrdenListadoResponse del backend). Las fechas llegan
 * sin zona horaria (LocalDateTime), en hora de Argentina. Los últimos valores son null hasta la primera
 * lectura y la patente es null si el camión vino solo con código externo.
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
}

/** Página de Spring Data serializada como DTO: {content, page}. */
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
