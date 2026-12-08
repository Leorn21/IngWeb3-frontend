import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Avisos cortos abajo de la pantalla (snackbar de Material). */
@Injectable({ providedIn: 'root' })
export class Notificador {
  private readonly snackBar = inject(MatSnackBar);

  error(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 6000, panelClass: 'snack-error' });
  }

  exito(mensaje: string): void {
    this.snackBar.open(mensaje, undefined, { duration: 3000, panelClass: 'snack-exito' });
  }
}
