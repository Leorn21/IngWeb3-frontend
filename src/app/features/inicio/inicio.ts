import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { debounceTime, filter } from 'rxjs';
import { AlarmasPendientesService } from '../../core/alarmas/alarmas-pendientes.service';
import { OrdenesService } from '../../core/api/ordenes.service';
import { AuthService } from '../../core/auth/auth.service';
import { TiempoRealService } from '../../core/websocket/tiempo-real.service';
import { ESTADOS_ORDEN, EstadoOrdenPipe } from '../../shared/ordenes/estado-orden';
import { Skeleton } from '../../shared/skeleton/skeleton';
import { TarjetaMetrica } from '../../shared/tarjeta-metrica/tarjeta-metrica';
import { cambiaElInicio } from './cambios';

/** Cuántas órdenes recibidas se muestran. */
const ULTIMAS = 3;

/**
 * Página de inicio: cantidad de órdenes en cada estado, alarmas pendientes y las últimas órdenes recibidas.
 * Cada tarjeta lleva al monitor (o a las alarmas) ya filtrado.
 */
@Component({
  selector: 'app-inicio',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    EstadoOrdenPipe,
    Skeleton,
    TarjetaMetrica,
  ],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio {
  private readonly ordenesService = inject(OrdenesService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly alarmas = inject(AlarmasPendientesService);

  protected readonly resumen = rxResource({
    stream: () => this.ordenesService.resumen(),
  });

  protected readonly ultimas = rxResource({
    stream: () =>
      this.ordenesService.listar({
        estado: null,
        numeroOrden: null,
        desde: null,
        hasta: null,
        page: 0,
        size: ULTIMAS,
        sort: 'fechaRecepcion,desc',
      }),
  });

  /** Una tarjeta por estado, de 1 a 4. Con el pedido en error, value() lanza una excepción: se usa hasValue(). */
  protected readonly estados = computed(() => {
    const cantidades = this.resumen.hasValue() ? this.resumen.value() : [];
    return ESTADOS_ORDEN.map((e) => ({
      ...e,
      cantidad: cantidades.find((c) => c.estado === e.valor)?.cantidad ?? null,
    }));
  });
  protected readonly total = computed(() =>
    this.resumen.hasValue() ? this.resumen.value().reduce((suma, c) => suma + c.cantidad, 0) : null,
  );
  protected readonly ordenesRecientes = computed(() =>
    this.ultimas.hasValue() ? this.ultimas.value().content : [],
  );

  constructor() {
    const tiempoReal = inject(TiempoRealService);
    const conocidas = new Map<number, number>();
    // Solo se vuelve a pedir si llegó una orden nueva o una cambió de estado (no con cada lectura). La espera de
    // 1 s junta varios avisos seguidos en un solo pedido
    tiempoReal.ordenes$
      .pipe(
        filter((orden) => cambiaElInicio(conocidas, orden)),
        debounceTime(1000),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.actualizar());
    tiempoReal.reconectado$.pipe(takeUntilDestroyed()).subscribe(() => this.actualizar());
  }

  actualizar(): void {
    this.resumen.reload();
    this.ultimas.reload();
  }

  /** Abre el detalle; con `desdeMonitor`, "Volver" regresa al inicio. */
  abrir(numeroOrden: number): void {
    this.router.navigate(['/ordenes', numeroOrden], { state: { desdeMonitor: true } });
  }
}
