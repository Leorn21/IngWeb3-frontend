import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { EL_401_NO_ES_DE_SESION } from './http-context';

const URL_LOGIN = `${environment.apiUrl}/login`;

/**
 * Agrega `Authorization: Bearer <token>` a los requests a la API y, si la API responde 401 (token
 * vencido o inválido), cierra la sesión y vuelve al login. Salvo que el request diga que su 401 es otra cosa
 * (EL_401_NO_ES_DE_SESION).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const esApi = req.url.startsWith(environment.apiUrl);
  const esLogin = req.url === URL_LOGIN;
  const token = auth.token;

  const request =
    esApi && !esLogin && token
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(request).pipe(
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        esApi &&
        !esLogin &&
        !req.context.get(EL_401_NO_ES_DE_SESION)
      ) {
        auth.logout('expirada');
      }
      return throwError(() => err);
    }),
  );
};
