import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Skeleton } from '../skeleton/skeleton';

/**
 * Tarjeta de una métrica (la "MetricCard" de un dashboard): un número grande, su título y un ícono. Toda la tarjeta
 * es un link (por ejemplo, al monitor ya filtrado). `color` es el nombre de una clase de colores de styles.scss
 * (estado-1 a estado-4, alarma-PENDIENTE…). Con `valor` en null muestra el skeleton del número.
 */
@Component({
  selector: 'app-tarjeta-metrica',
  imports: [DecimalPipe, RouterLink, MatIconModule, Skeleton],
  templateUrl: './tarjeta-metrica.html',
  styleUrl: './tarjeta-metrica.scss',
})
export class TarjetaMetrica {
  readonly titulo = input.required<string>();
  readonly valor = input.required<number | null>();
  readonly icono = input<string | null>(null);
  readonly color = input('neutra');
  readonly link = input.required<string>();
  readonly queryParams = input<Record<string, string | number> | null>(null);
}
