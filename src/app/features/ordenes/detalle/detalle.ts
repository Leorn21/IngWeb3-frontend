import { DatePipe, DecimalPipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { OrdenesService } from '../../../core/api/ordenes.service';
import { mensajeDeError } from '../../../core/http/api-error';
import { EtaPipe, TranscurridoPipe } from '../../../shared/carga/carga.pipes';
import { ANCLA_CONCILIACION } from '../../../shared/ordenes/conciliacion';
import {
  ESTADO_CON_PESAJE_INICIAL,
  ESTADO_FINALIZADA,
  EstadoOrdenPipe,
} from '../../../shared/ordenes/estado-orden';
import { relojPorSegundo } from '../../../shared/reloj';
import { ConciliacionOrden } from './conciliacion/conciliacion';
import { datosDelGrafico, GRAFICOS, OPCIONES_GRAFICO } from './graficos-carga';
import { lineaDeTiempo } from './linea-de-tiempo';

/**
 * Detalle de una orden (/ordenes/:numeroOrden): datos, línea de tiempo con quién hizo cada paso, estado de
 * la carga (ETA y tiempo transcurrido con los cálculos del monitor), conciliación si está finalizada y
 * gráficos de las lecturas guardadas.
 */
@Component({
  selector: 'app-detalle',
  imports: [
    DatePipe,
    DecimalPipe,
    EstadoOrdenPipe,
    EtaPipe,
    TranscurridoPipe,
    BaseChartDirective,
    ConciliacionOrden,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatTabsModule,
  ],
  // Chart.js solo se carga con esta pantalla (no pesa en la carga inicial de la app)
  providers: [provideCharts(withDefaultRegisterables())],
  templateUrl: './detalle.html',
  styleUrl: './detalle.scss',
})
export class Detalle {
  private readonly ordenesService = inject(OrdenesService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  /** Parámetro de la ruta (withComponentInputBinding). */
  readonly numeroOrden = input.required<string>();
  /** El número de la URL, o null si no es un número (por ejemplo, /ordenes/abc): no se pide nada. */
  protected readonly numero = computed(() =>
    /^\d+$/.test(this.numeroOrden()) ? Number(this.numeroOrden()) : null,
  );

  protected readonly detalle = rxResource({
    params: () => this.numero() ?? undefined,
    stream: ({ params }) => this.ordenesService.obtener(params),
  });

  // Las lecturas se piden recién cuando la orden existe (si no, serían dos avisos del mismo 404)
  protected readonly lecturas = rxResource({
    params: () => (this.detalle.hasValue() ? (this.numero() ?? undefined) : undefined),
    stream: ({ params }) => this.ordenesService.lecturas(params),
  });

  // Con el pedido en error, value() lanza una excepción: se lee solo si hasValue()
  protected readonly orden = computed(() =>
    this.detalle.hasValue() ? this.detalle.value() : null,
  );
  protected readonly listaLecturas = computed(() =>
    this.lecturas.hasValue() ? this.lecturas.value() : [],
  );

  protected readonly noExiste = computed(() => {
    const error = this.detalle.error();
    return this.numero() === null || (error instanceof HttpErrorResponse && error.status === 404);
  });
  protected readonly mensajeError = computed(() => {
    const error = this.detalle.error();
    return error ? mensajeDeError(error) : null;
  });

  protected readonly eventos = computed(() => {
    const orden = this.orden();
    return orden ? lineaDeTiempo(orden) : [];
  });

  /** Avance de la carga: masa acumulada sobre el preset, de 0 a 100. */
  protected readonly porcentaje = computed(() => {
    const orden = this.orden();
    if (!orden?.ultimaMasaAcumulada) {
      return 0;
    }
    return Math.min(100, (orden.ultimaMasaAcumulada / orden.preset) * 100);
  });

  protected readonly cargando = computed(() => this.orden()?.estado === ESTADO_CON_PESAJE_INICIAL);
  protected readonly finalizada = computed(() => this.orden()?.estado === ESTADO_FINALIZADA);
  /** Se entró con /ordenes/N#conciliacion (el acceso directo del monitor). */
  protected readonly irAConciliacion =
    inject(ActivatedRoute).snapshot.fragment === ANCLA_CONCILIACION;
  protected readonly ahora = relojPorSegundo(this.cargando);

  protected readonly graficos = GRAFICOS;
  protected readonly opcionesGrafico = OPCIONES_GRAFICO;
  protected readonly datosGraficos = computed(() =>
    GRAFICOS.map((g) => datosDelGrafico(g, this.listaLecturas(), this.orden()?.preset ?? 0)),
  );

  actualizar(): void {
    this.detalle.reload();
    this.lecturas.reload();
  }

  /** Vuelve al monitor con los filtros que tenía; si se entró por URL directa, al monitor sin filtros. */
  volver(): void {
    if ((this.location.getState() as { desdeMonitor?: boolean } | null)?.desdeMonitor) {
      this.location.back();
    } else {
      this.router.navigate(['/ordenes']);
    }
  }
}
