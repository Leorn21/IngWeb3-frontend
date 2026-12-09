import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort, SortDirection } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FiltroOrdenes } from '../../../core/api/ordenes.models';
import { OrdenesService } from '../../../core/api/ordenes.service';
import { EtaPipe, TranscurridoPipe } from '../../../shared/carga/carga.pipes';
import {
  ESTADO_CON_PESAJE_INICIAL,
  ESTADOS_ORDEN,
  EstadoOrdenPipe,
} from '../../../shared/ordenes/estado-orden';
import { PaginadorEnCastellano } from '../../../shared/paginador-es';
import { relojPorSegundo } from '../../../shared/reloj';

const TAMANIO_POR_DEFECTO = 20;

/**
 * Monitor de órdenes. Filtro, orden y página viven en la URL (?estado=2&page=1&size=20&sort=estado,asc):
 * sobreviven a un F5 y a volver desde el detalle. Cada cambio navega y la URL vuelve a pedir la página.
 */
@Component({
  selector: 'app-monitor',
  imports: [
    DatePipe,
    DecimalPipe,
    EstadoOrdenPipe,
    EtaPipe,
    TranscurridoPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginadorEnCastellano }],
  templateUrl: './monitor.html',
  styleUrl: './monitor.scss',
})
export class Monitor {
  private readonly ordenesService = inject(OrdenesService);
  private readonly router = inject(Router);

  // Query params (withComponentInputBinding)
  readonly estado = input<string>();
  readonly page = input<string>();
  readonly size = input<string>();
  readonly sort = input<string>();

  protected readonly estados = ESTADOS_ORDEN;
  protected readonly columnas = [
    'numeroOrden',
    'estado',
    'patente',
    'preset',
    'carga',
    'temperatura',
    'densidad',
    'caudal',
    'eta',
    'transcurrido',
    'fechaCargaPrevista',
    'fechaRecepcion',
  ];

  protected readonly filtro = computed<FiltroOrdenes>(() => ({
    estado: Number(this.estado()) || null,
    page: Number(this.page()) || 0,
    size: Number(this.size()) || TAMANIO_POR_DEFECTO,
    sort: this.sort() || null,
  }));

  /** Se vuelve a pedir cada vez que cambia el filtro; `reload()` para el botón Actualizar. */
  protected readonly ordenes = rxResource({
    params: () => this.filtro(),
    stream: ({ params }) => this.ordenesService.listar(params),
  });

  // Con el pedido en error, value() lanza una excepción: se lee solo si hasValue()
  protected readonly filas = computed(() =>
    this.ordenes.hasValue() ? this.ordenes.value().content : [],
  );
  protected readonly total = computed(() =>
    this.ordenes.hasValue() ? this.ordenes.value().page.totalElements : 0,
  );

  // El reloj solo corre si en la página hay alguna orden cargando (estado 2)
  private readonly hayCargando = computed(() =>
    this.filas().some((o) => o.estado === ESTADO_CON_PESAJE_INICIAL),
  );
  protected readonly ahora = relojPorSegundo(this.hayCargando);

  // MatSort muestra el orden de la URL: "estado,asc" → columna estado, dirección asc
  protected readonly sortActivo = computed(() => this.filtro().sort?.split(',')[0] ?? '');
  protected readonly sortDireccion = computed(
    () => (this.filtro().sort?.split(',')[1] ?? '') as SortDirection,
  );

  cambiarEstado(estado: number | null): void {
    this.navegar({ estado, page: null });
  }

  cambiarOrden(sort: Sort): void {
    this.navegar({ sort: sort.direction ? `${sort.active},${sort.direction}` : null, page: null });
  }

  cambiarPagina(evento: PageEvent): void {
    this.navegar({ page: evento.pageIndex || null, size: evento.pageSize });
  }

  abrir(numeroOrden: number): void {
    this.router.navigate(['/ordenes', numeroOrden]);
  }

  /** Cambia los query params (null los saca de la URL). Al filtrar u ordenar se vuelve a la página 0. */
  private navegar(cambios: Record<string, string | number | null>): void {
    this.router.navigate([], { queryParams: cambios, queryParamsHandling: 'merge' });
  }
}
