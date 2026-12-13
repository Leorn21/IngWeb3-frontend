import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { switchMap, throwError, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ROL_ADMIN } from '../auth/auth.models';
import { AuthService } from '../auth/auth.service';
import { SimulacionService } from './simulacion.service';

const URL_LOGIN = `${environment.apiUrl}/login`;

/**
 * Aplica lo que se configuró en la página Dev: espera `demoraMs` antes de mandar el pedido y, con el error
 * activado, responde un 500 sin llegar al backend. Solo con un ADMIN logueado (si después entra un operador, no
 * le afecta) y nunca en el login. Va último en la cadena: el 500 simulado pasa por el errorInterceptor y se avisa
 * como cualquier error real.
 */
export const simulacionInterceptor: HttpInterceptorFn = (req, next) => {
  const simulacion = inject(SimulacionService);
  const auth = inject(AuthService);
  if (
    !simulacion.activa() ||
    !auth.tieneRol(ROL_ADMIN) ||
    !req.url.startsWith(environment.apiUrl) ||
    req.url === URL_LOGIN
  ) {
    return next(req);
  }
  return timer(simulacion.demoraMs()).pipe(
    switchMap(() =>
      simulacion.error()
        ? throwError(
            () =>
              new HttpErrorResponse({
                status: 500,
                statusText: 'Internal Server Error',
                url: req.url,
                error: { code: 500, message: 'Error simulado desde la página Dev' },
              }),
          )
        : next(req),
    ),
  );
};
