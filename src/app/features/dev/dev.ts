import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SimulacionService } from '../../core/dev/simulacion.service';

/** Demoras que se pueden elegir, en milisegundos. */
const DEMORAS = [0, 1000, 2000, 3000, 5000];

/**
 * Página Dev (solo ADMIN): simula una red lenta o un servidor caído para mostrar los estados de la interfaz
 * (skeleton, error, vacío) sin tocar el backend. Lo aplica el simulacionInterceptor.
 */
@Component({
  selector: 'app-dev',
  imports: [
    RouterLink,
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatIconModule,
    MatSlideToggleModule,
  ],
  templateUrl: './dev.html',
  styleUrl: './dev.scss',
})
export class Dev {
  protected readonly simulacion = inject(SimulacionService);
  protected readonly demoras = DEMORAS;

  protected texto(ms: number): string {
    return ms === 0 ? 'Sin demora' : `${ms / 1000} s`;
  }
}
