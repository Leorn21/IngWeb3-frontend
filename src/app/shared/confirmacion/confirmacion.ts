import { Component, inject, Injector } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom, map, Observable } from 'rxjs';

export interface DatosConfirmacion {
  titulo: string;
  mensaje: string;
  /** Texto del botón que confirma (por defecto, "Aceptar"). */
  confirmar?: string;
  /** Texto del botón que cancela (por defecto, "Cancelar"). */
  cancelar?: string;
}

/**
 * Diálogo de confirmación propio (en lugar de window.confirm, que no respeta el estilo de la app). Se cierra con
 * true si se confirma y con false o undefined si se cancela o se cierra con Escape.
 */
@Component({
  selector: 'app-confirmacion',
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>{{ datos.titulo }}</h2>
    <mat-dialog-content>{{ datos.mensaje }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="false" cdkFocusInitial>
        {{ datos.cancelar ?? 'Cancelar' }}
      </button>
      <button mat-flat-button type="button" [mat-dialog-close]="true">
        {{ datos.confirmar ?? 'Aceptar' }}
      </button>
    </mat-dialog-actions>
  `,
})
export class Confirmacion {
  protected readonly datos = inject<DatosConfirmacion>(MAT_DIALOG_DATA);
}

/** Abre el diálogo y emite true solo si el usuario confirmó. */
export function confirmar(dialog: MatDialog, datos: DatosConfirmacion): Observable<boolean> {
  return dialog
    .open(Confirmacion, { data: datos, width: '420px', autoFocus: 'dialog' })
    .afterClosed()
    .pipe(map((resultado) => resultado === true));
}

/**
 * Pregunta del guard de cambios sin guardar. Recibe el injector porque se llama fuera de un componente. Una
 * pantalla puede cambiar los textos con `aviso`.
 */
export function confirmarSalidaSinGuardar(
  injector: Injector,
  aviso?: DatosConfirmacion,
): Promise<boolean> {
  return firstValueFrom(
    confirmar(injector.get(MatDialog), {
      titulo: 'Hay cambios sin guardar',
      mensaje: 'Si salís ahora se pierden los cambios que hiciste en esta pantalla.',
      confirmar: 'Salir sin guardar',
      cancelar: 'Seguir editando',
      ...aviso,
    }),
  );
}
