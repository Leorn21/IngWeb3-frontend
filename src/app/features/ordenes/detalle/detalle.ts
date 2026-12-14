import { DatePipe, DecimalPipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { OrdenListado } from '../../../core/api/ordenes.models';
import { OrdenesService } from '../../../core/api/ordenes.service';
import { mensajeDeError } from '../../../core/http/api-error';
import { TiempoRealService } from '../../../core/websocket/tiempo-real.service';
import { TemaService } from '../../../core/tema/tema.service';
import { EtaPipe, TranscurridoPipe } from '../../../shared/carga/carga.pipes';
import { ANCLA_CONCILIACION } from '../../../shared/ordenes/conciliacion';
import {
  ESTADO_CON_PESAJE_INICIAL,
  ESTADO_FINALIZADA,
  EstadoOrdenPipe,
} from '../../../shared/ordenes/estado-orden';
import { cambioEnDetalle } from '../../../shared/ordenes/tiempo-real';
import { relojPorSegundo } from '../../../shared/reloj';
import { AlarmasOrden } from './alarmas-orden/alarmas-orden';
import { ConciliacionOrden } from './conciliacion/conciliacion';
import { datosDelGrafico, GRAFICOS, opcionesDelGrafico } from './graficos-carga';
import { Skeleton } from '../../../shared/skeleton/skeleton';
import { lineaDeTiempo } from './linea-de-tiempo';

/**
 * Detalle de una orden (/ordenes/:numeroOrden): datos, línea de tiempo con quién hizo cada paso, estado de
 * la carga (ETA y tiempo transcurrido con los cálculos del monitor), conciliación si está finalizada y
 * gráficos de las lecturas guardadas y alarmas de temperatura de la orden.
 * Por WebSocket se actualiza en vivo: los gráficos suman cada lectura que llega (al recargar, se ven solo las
 * guardadas en detalle_carga).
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
    AlarmasOrden,
    ConciliacionOrden,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatTabsModule,
    Skeleton,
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
  // Los dos leen el tema: al pasar a claro u oscuro, los gráficos se redibujan con los colores nuevos
  private readonly tema = inject(TemaService);
  protected readonly opcionesGrafico = computed(() => {
    this.tema.oscuro();
    return opcionesDelGrafico();
  });
  protected readonly datosGraficos = computed(() => {
    this.tema.oscuro();
    return GRAFICOS.map((g) => datosDelGrafico(g, this.listaLecturas(), this.orden()?.preset ?? 0));
  });

  private readonly tiempoReal = inject(TiempoRealService);

  constructor() {
    this.tiempoReal.ordenes$.pipe(takeUntilDestroyed()).subscribe((orden) => this.recibir(orden));
    // Después de un corte se perdieron mensajes: se vuelve a pedir todo
    this.tiempoReal.reconectado$.pipe(takeUntilDestroyed()).subscribe(() => this.actualizar());
  }

  actualizar(): void {
    this.detalle.reload();
    this.lecturas.reload();
  }

  /**
   * Una orden que llegó por WebSocket. Si es esta y sigue en el mismo estado (una lectura), se actualizan los
   * valores y se suma el punto a los gráficos; si cambió de estado, se vuelve a pedir el detalle.
   */
  private recibir(orden: OrdenListado): void {
    const detalle = this.orden();
    // Mientras se piden datos no se toca nada: cambiarlos cancelaría el pedido, y lo que llega ya es lo nuevo
    if (!detalle || this.detalle.isLoading() || this.lecturas.isLoading()) {
      return;
    }
    const cambio = cambioEnDetalle(detalle, this.listaLecturas(), orden);
    if (cambio.accion === 'recargar') {
      this.actualizar();
    } else if (cambio.accion === 'actualizar') {
      this.detalle.set(cambio.detalle);
      if (this.lecturas.hasValue()) {
        this.lecturas.set(cambio.lecturas);
      }
    }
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
