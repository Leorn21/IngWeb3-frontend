import { DatePipe, DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Skeleton } from '../../../../shared/skeleton/skeleton';
import { OrdenDetalle } from '../../../../core/api/ordenes.models';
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
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTooltipModule,
    Skeleton,
  ],
  templateUrl: './conciliacion.html',
  styleUrl: './conciliacion.scss',
})
export class ConciliacionOrden {
  private readonly ordenesService = inject(OrdenesService);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly numeroOrden = input.required<number>();
  /** Lleva la pantalla hasta la tarjeta al abrir (acceso directo desde el monitor). */
  readonly enfocar = input(false);
  /** Datos de la orden para el encabezado de la hoja impresa (cliente, producto, camión, chofer). */
  readonly orden = input<OrdenDetalle | null>(null);

  private readonly injector = inject(Injector);
  private readonly comprobante = viewChild.required<ElementRef<HTMLElement>>('comprobante');
  /** Fecha y hora de emisión que sale en la hoja impresa. */
  protected readonly emitida = signal(new Date());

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

  /**
   * Imprime solo la conciliación. Se copia la tarjeta (con su encabezado de impresión) a un contenedor suelto en el
   * body, y la clase `imprimiendo` oculta el resto de la app en la hoja (styles.scss). En el diálogo del navegador se
   * puede elegir "Guardar como PDF"; el título de la pestaña es el nombre que propone para el archivo.
   */
  imprimir(): void {
    this.emitida.set(new Date());
    // Espera a que se dibuje la fecha de emisión antes de copiar
    afterNextRender(
      () => {
        const copia = this.comprobante().nativeElement.cloneNode(true) as HTMLElement;
        copia.id = 'impresion';
        document.body.appendChild(copia);
        document.body.classList.add('imprimiendo');
        const titulo = document.title;
        document.title = `Conciliacion orden ${this.numeroOrden()}`;
        window.print();
        document.title = titulo;
        document.body.classList.remove('imprimiendo');
        copia.remove();
      },
      { injector: this.injector },
    );
  }
}
