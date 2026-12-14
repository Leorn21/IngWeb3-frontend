/**
 * Pedidos y respuestas de los pasos del circuito de una orden (puntos 1 a 5). Los usa el simulador del admin,
 * que hace de SAP, de la balanza (TMS) y del sistema de carga. Masas en kg, caudal en kg/h, temperatura en °C.
 */

export interface CisternaSap {
  nombre: string;
  capacidadLitros: number;
}

/** Orden tal como la manda SAP (POST /ordenes). Los textos opcionales van null si no se cargaron. */
export interface OrdenSap {
  numeroOrden: number;
  fechaCargaPrevista: string;
  preset: number;
  camion: {
    codigoExterno: string | null;
    patente: string | null;
    descripcion: string | null;
    cisternas: CisternaSap[];
  };
  chofer: {
    codigoExterno: string | null;
    nombre: string;
    apellido: string;
    documento: string | null;
  };
  cliente: { codigoExterno: string; razonSocial: string; contacto: string | null };
  producto: { codigoExterno: string; nombre: string; descripcion: string | null };
}

export interface PesajeInicialRespuesta {
  numeroOrden: number;
  tara: number;
  fechaPesajeInicial: string;
  /** Contraseña de 5 dígitos que habilita la carga. */
  passwordActivacion: number;
}

export interface Lectura {
  masaAcumulada: number;
  densidad: number;
  temperatura: number;
  caudal: number;
}

export interface LecturaRespuesta extends Lectura {
  numeroOrden: number;
  fechaUltimoDato: string;
  /** Si además de actualizar la orden se guardó en detalle_carga (según la frecuencia). */
  guardadoEnDetalle: boolean;
}

export interface CierreRespuesta {
  numeroOrden: number;
  estado: number;
  ultimaMasaAcumulada: number;
  fechaFinCarga: string;
}
