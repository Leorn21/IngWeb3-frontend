import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Observable } from 'rxjs';
import { Alarma } from '../../../core/api/alarmas.models';
import { AlarmasService } from '../../../core/api/alarmas.service';
import { mensajeDeError } from '../../../core/http/api-error';
import { LARGO_MAXIMO_OBSERVACION } from '../../../shared/alarmas/alarmas';

/**
 * Diálogo para aceptar una alarma con una observación opcional. Lo abren la pantalla de alarmas y el detalle de
 * la orden. Se cierra con la alarma aceptada, o con undefined si se canceló.
 * Si el back responde un error (por ejemplo, 409 porque otro usuario la aceptó antes), se muestra acá mismo.
 */
@Component({
  selector: 'app-aceptar-alarma',
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
  ],
  templateUrl: './aceptar-alarma.html',
  styleUrl: './aceptar-alarma.scss',
})
export class AceptarAlarma {
  private readonly alarmasService = inject(AlarmasService);
  private readonly dialogRef = inject<MatDialogRef<AceptarAlarma, Alarma>>(MatDialogRef);
  protected readonly alarma = inject<Alarma>(MAT_DIALOG_DATA);

  protected readonly largoMaximo = LARGO_MAXIMO_OBSERVACION;
  protected readonly observacion = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(LARGO_MAXIMO_OBSERVACION)],
  });
  // Con [formGroup] el envío lo maneja Angular (ngSubmit) y el navegador no recarga la página
  protected readonly form = new FormGroup({ observacion: this.observacion });
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);

  aceptar(): void {
    if (this.observacion.invalid || this.enviando()) {
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    const texto = this.observacion.value.trim();
    this.alarmasService.aceptar(this.alarma.id, texto || null).subscribe({
      next: (aceptada) => this.dialogRef.close(aceptada),
      error: (err) => {
        this.enviando.set(false);
        this.error.set(mensajeDeError(err));
      },
    });
  }
}

/** Abre el diálogo y devuelve la alarma aceptada (o undefined si se canceló). */
export function abrirAceptarAlarma(dialog: MatDialog, alarma: Alarma): Observable<Alarma | undefined> {
  return dialog
    .open<AceptarAlarma, Alarma, Alarma>(AceptarAlarma, { data: alarma, width: '480px', autoFocus: 'textarea' })
    .afterClosed();
}
