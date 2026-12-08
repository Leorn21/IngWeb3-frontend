import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { mensajeDeError } from './api-error';
import { SIN_NOTIFICAR_ERROR } from './http-context';
import { Notificador } from './notificador.service';

/**
 * Muestra un aviso con el mensaje del backend ante cualquier error HTTP (403, 404, 409, 500, sin
 * conexión...). El 401 no se avisa porque lo resuelve el authInterceptor volviendo al login.
 * Un request puede pedir que no se avise con el contexto SIN_NOTIFICAR_ERROR.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificador = inject(Notificador);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status !== 401 &&
        !req.context.get(SIN_NOTIFICAR_ERROR)
      ) {
        notificador.error(mensajeDeError(err));
      }
      return throwError(() => err);
    }),
  );
};
