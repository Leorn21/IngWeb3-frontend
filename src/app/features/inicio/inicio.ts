import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Pantalla provisoria: la reemplaza el monitor de órdenes (ticket 03). */
@Component({
  selector: 'app-inicio',
  imports: [MatCardModule, MatIconModule],
  template: `
    <mat-card appearance="outlined">
      <mat-card-header>
        <mat-icon mat-card-avatar>local_shipping</mat-icon>
        <mat-card-title>Monitor de órdenes</mat-card-title>
        <mat-card-subtitle>Base del frontend lista</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content>
        <p>
          Acá va a estar la tabla de órdenes con su estado y los datos de la carga en tiempo real.
        </p>
      </mat-card-content>
    </mat-card>
  `,
})
export class Inicio {}
