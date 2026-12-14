import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/**
 * Avisos cortos abajo de la pantalla (snackbar de Material): error, éxito, aviso e info, cada uno con su color
 * (clases snack-* de styles.scss).
 */
@Injectable({ providedIn: 'root' })
export class Notificador {
  private readonly snackBar = inject(MatSnackBar);

  error(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 6000, panelClass: 'snack-error' });
  }

  exito(mensaje: string): void {
    this.snackBar.open(mensaje, undefined, { duration: 3000, panelClass: 'snack-exito' });
  }

  /** Algo que conviene revisar pero no es un error (por ejemplo, un dato que se ajustó). */
  aviso(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', { duration: 5000, panelClass: 'snack-aviso' });
  }

  /** Información neutra (por ejemplo, "Sonido de alarmas desactivado"). */
  info(mensaje: string): void {
    this.snackBar.open(mensaje, undefined, { duration: 3000, panelClass: 'snack-info' });
  }
}
