import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, ElementRef, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { OrdenesService } from '../../../../core/api/ordenes.service';
import { mensajeDeError } from '../../../../core/http/api-error';
import {
  porcentajeDiferencia,
  superaTolerancia,
  TOLERANCIA_PORCENTAJE,
} from '../../../../shared/ordenes/conciliacion';

/**
 * Conciliación de una orden finalizada: lo que pesó la balanza contra lo que midió el caudalímetro. El
 * detalle la muestra solo en estado 4.
 */
@Component({
  selector: 'app-conciliacion',
  imports: [DecimalPipe, MatButtonModule, MatCardModule, MatIconModule, MatProgressBarModule],
  templateUrl: './conciliacion.html',
  styleUrl: './conciliacion.scss',
})
export class ConciliacionOrden {
  private readonly ordenesService = inject(OrdenesService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly numeroOrden = input.required<number>();
  /** Lleva la pantalla hasta la tarjeta al abrir (acceso directo desde el monitor). */
  readonly enfocar = input(false);

  protected readonly conciliacion = rxResource({
    params: () => this.numeroOrden(),
    stream: ({ params }) => this.ordenesService.conciliacion(params),
  });

  // Con el pedido en error, value() lanza una excepción: se lee solo si hasValue()
  protected readonly datos = computed(() =>
    this.conciliacion.hasValue() ? this.conciliacion.value() : null,
  );
  protected readonly mensajeError = computed(() => {
    const error = this.conciliacion.error();
    return error ? mensajeDeError(error) : null;
  });

  protected readonly tolerancia = TOLERANCIA_PORCENTAJE;
  protected readonly porcentaje = computed(() => {
    const datos = this.datos();
    return datos ? porcentajeDiferencia(datos) : null;
  });
  protected readonly fueraDeTolerancia = computed(() => {
    const datos = this.datos();
    return datos !== null && superaTolerancia(datos);
  });

  constructor() {
    // Espera los datos (con la tarjeta ya dibujada) y lo hace una sola vez
    const enfoque = effect(() => {
      if (this.enfocar() && this.datos()) {
        setTimeout(() => this.elemento.nativeElement.scrollIntoView({ block: 'start' }));
        enfoque.destroy();
      }
    });
  }
}
