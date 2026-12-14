import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Skeleton } from '../../../../shared/skeleton/skeleton';
import { filter } from 'rxjs';
import { Alarma } from '../../../../core/api/alarmas.models';
import { AlarmasService } from '../../../../core/api/alarmas.service';
import { Notificador } from '../../../../core/http/notificador.service';
import { TiempoRealService } from '../../../../core/websocket/tiempo-real.service';
import { alarmasDeLaOrden, textoEstadoAlarma } from '../../../../shared/alarmas/alarmas';
import { abrirAceptarAlarma } from '../../../alarmas/aceptar-alarma/aceptar-alarma';

/** Una orden tiene pocas alarmas (como mucho una pendiente a la vez): alcanza con una página. */
const MAXIMO_ALARMAS = 100;

/**
 * Alarmas de temperatura de una orden, en el detalle: las pendientes se pueden aceptar desde acá; en las aceptadas
 * se ve quién, cuándo y la observación. Se actualiza sola cuando llega por WebSocket una alarma de esta orden.
 */
@Component({
  selector: 'app-alarmas-orden',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    Skeleton,
  ],
  templateUrl: './alarmas-orden.html',
  styleUrl: './alarmas-orden.scss',
})
export class AlarmasOrden {
  private readonly alarmasService = inject(AlarmasService);
  private readonly dialog = inject(MatDialog);
  private readonly notificador = inject(Notificador);

  readonly numeroOrden = input.required<number>();

  protected readonly textoEstado = textoEstadoAlarma;

  protected readonly alarmas = rxResource({
    params: () => this.numeroOrden(),
    stream: ({ params }) =>
      this.alarmasService.listar({
        estado: null,
        numeroOrden: String(params),
        page: 0,
        size: MAXIMO_ALARMAS,
        sort: 'fecha,desc',
      }),
  });

  // Con el pedido en error, value() lanza una excepción: se lee solo si hasValue()
  protected readonly lista = computed(() =>
    this.alarmas.hasValue() ? alarmasDeLaOrden(this.alarmas.value().content, this.numeroOrden()) : [],
  );
  protected readonly pendientes = computed(
    () => this.lista().filter((a) => a.estado === 'PENDIENTE').length,
  );

  constructor() {
    const tiempoReal = inject(TiempoRealService);
    tiempoReal.alarmas$
      .pipe(
        filter((a) => a.numeroOrden === this.numeroOrden()),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.alarmas.reload());
    tiempoReal.reconectado$.pipe(takeUntilDestroyed()).subscribe(() => this.alarmas.reload());
  }

  aceptar(alarma: Alarma): void {
    abrirAceptarAlarma(this.dialog, alarma).subscribe((aceptada) => {
      if (aceptada) {
        this.notificador.exito('Alarma aceptada');
        this.alarmas.reload();
      }
    });
  }
}
