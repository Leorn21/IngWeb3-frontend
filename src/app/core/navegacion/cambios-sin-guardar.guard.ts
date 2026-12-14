import { inject, Injector } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import type { DatosConfirmacion } from '../../shared/confirmacion/confirmacion';
import { AuthService } from '../auth/auth.service';

/** Pantalla con un formulario que puede tener cambios sin guardar. */
export interface ConCambiosSinGuardar {
  hayCambiosSinGuardar(): boolean;
  /** Textos propios del aviso; si no están, se usa el genérico de cambios sin guardar. */
  avisoAlSalir?(): DatosConfirmacion;
}

/**
 * Antes de salir de una pantalla con cambios sin guardar pregunta si se quieren descartar. Si la sesión ya se
 * cerró (logout o vencimiento), deja salir sin preguntar: los cambios no se podrían guardar igual.
 * El diálogo se carga recién cuando hace falta (import dinámico): el guard está en las rutas y, si lo importara
 * directo, sumaría el diálogo de Material a la carga inicial de toda la app.
 */
export const cambiosSinGuardarGuard: CanDeactivateFn<ConCambiosSinGuardar> = (pantalla) => {
  if (!pantalla.hayCambiosSinGuardar() || !inject(AuthService).logueado()) {
    return true;
  }
  const injector = inject(Injector);
  return import('../../shared/confirmacion/confirmacion').then((m) =>
    m.confirmarSalidaSinGuardar(injector, pantalla.avisoAlSalir?.()),
  );
};
