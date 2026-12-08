import { HttpErrorResponse } from '@angular/common/http';

/** Formato de error del backend: {"message", "code", "devInfo"}. */
interface ErrorApi {
  message?: string;
  code?: number;
}

const MENSAJES_POR_CODIGO: Record<number, string> = {
  0: 'No se pudo conectar con el servidor',
  400: 'Los datos enviados no son válidos',
  401: 'Tu sesión no es válida. Volvé a ingresar',
  403: 'No tenés permisos para hacer esta operación',
  404: 'No se encontró lo que buscabas',
  409: 'La operación no se puede hacer en el estado actual',
  500: 'Error interno del servidor',
  502: 'El servidor no está disponible',
  503: 'El servidor no está disponible',
  504: 'El servidor tardó demasiado en responder',
};

/** Mensaje para mostrar al usuario: el que manda el backend o uno genérico según el código HTTP. */
export function mensajeDeError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const cuerpo = err.error as ErrorApi | null;
    if (
      err.status !== 0 &&
      err.status < 500 &&
      typeof cuerpo?.message === 'string' &&
      cuerpo.message
    ) {
      return cuerpo.message;
    }
    return MENSAJES_POR_CODIGO[err.status] ?? `Error inesperado (${err.status})`;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Error inesperado';
}
