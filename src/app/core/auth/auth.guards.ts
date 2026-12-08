import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ROLES_FRONT } from './auth.models';
import { AuthService } from './auth.service';

/** Rutas privadas: sin sesión (o con un rol que no usa el front) se va al login. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.logueado() && auth.tieneRol(...ROLES_FRONT)) {
    return true;
  }
  return router.createUrlTree(['/login'], { queryParams: { volver: state.url } });
};

/** El login no tiene sentido con una sesión abierta: se va directo a la app. */
export const invitadoGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.logueado() ? router.createUrlTree(['/ordenes']) : true;
};
