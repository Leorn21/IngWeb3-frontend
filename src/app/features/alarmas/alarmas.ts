import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, input } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort, SortDirection } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Alarma, EstadoAlarma, FiltroAlarmas } from '../../core/api/alarmas.models';
import { AlarmasService } from '../../core/api/alarmas.service';
import { Notificador } from '../../core/http/notificador.service';
import { TiempoRealService } from '../../core/websocket/tiempo-real.service';
import {
  ESTADOS_ALARMA,
  estadoAlarmaDeTexto,
  textoEstadoAlarma,
} from '../../shared/alarmas/alarmas';
import { PaginadorEnCastellano } from '../../shared/paginador-es';
import { Skeleton } from '../../shared/skeleton/skeleton';
import { abrirAceptarAlarma } from './aceptar-alarma/aceptar-alarma';

const TAMANIO_POR_DEFECTO = 20;
/** Espera después de la última tecla antes de buscar por número, para no pedir una página por dígito. */
const ESPERA_BUSQUEDA_MS = 400;
/** Espera antes de recargar por un aviso del WebSocket (junta varios avisos en un pedido). */
const ESPERA_RECARGA_MS = 500;

/**
 * Listado de alarmas (/alarmas). Filtros, orden y página viven en la URL, como en el monitor
 * (?estado=PENDIENTE&numeroOrden=1001&page=0&size=20&sort=fecha,desc). Las pendientes se aceptan con un diálogo;
 * en las aceptadas se ve quién, cuándo y la observación.
 * Por WebSocket: cada alarma creada o aceptada (por cualquier usuario) vuelve a pedir la página.
 */
@Component({
  selector: 'app-alarmas',
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    Skeleton,
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginadorEnCastellano }],
  templateUrl: './alarmas.html',
  styleUrl: './alarmas.scss',
})
export class Alarmas {
  private readonly alarmasService = inject(AlarmasService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly notificador = inject(Notificador);

  // Query params (withComponentInputBinding)
  readonly estado = input<string>();
  readonly numeroOrden = input<string>();
  readonly page = input<string>();
  readonly size = input<string>();
  readonly sort = input<string>();

  protected readonly estados = ESTADOS_ALARMA;
  protected readonly textoEstado = textoEstadoAlarma;
  protected readonly columnas = [
    'estado',
    'numeroOrden',
    'fecha',
    'temperatura',
    'masaAcumulada',
    'densidad',
    'caudal',
    'aceptacion',
    'acciones',
  ];

  protected readonly filtro = computed<FiltroAlarmas>(() => ({
    estado: estadoAlarmaDeTexto(this.estado()),
    numeroOrden: this.numeroOrden() || null,
    page: Number(this.page()) || 0,
    size: Number(this.size()) || TAMANIO_POR_DEFECTO,
    sort: this.sort() || null,
  }));

  protected readonly alarmas = rxResource({
    params: () => this.filtro(),
    stream: ({ params }) => this.alarmasService.listar(params),
  });

  // Con el pedido en error, value() lanza una excepción: se lee solo si hasValue()
  protected readonly filas = computed(() =>
    this.alarmas.hasValue() ? this.alarmas.value().content : [],
  );
  protected readonly total = computed(() =>
    this.alarmas.hasValue() ? this.alarmas.value().page.totalElements : 0,
  );

  // MatSort muestra el orden de la URL; sin sort, el del back (fecha descendente)
  protected readonly sortActivo = computed(() => this.filtro().sort?.split(',')[0] ?? 'fecha');
  protected readonly sortDireccion = computed(
    () => (this.filtro().sort?.split(',')[1] ?? 'desc') as SortDirection,
  );

  protected readonly hayFiltros = computed(
    () => this.filtro().estado !== null || this.filtro().numeroOrden !== null,
  );

  private temporizadorBusqueda?: ReturnType<typeof setTimeout>;
  private temporizadorRecarga?: ReturnType<typeof setTimeout>;

  constructor() {
    const tiempoReal = inject(TiempoRealService);
    tiempoReal.alarmas$.pipe(takeUntilDestroyed()).subscribe(() => this.programarRecarga());
    tiempoReal.reconectado$.pipe(takeUntilDestroyed()).subscribe(() => this.alarmas.reload());
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.temporizadorBusqueda);
      clearTimeout(this.temporizadorRecarga);
    });
  }

  /** Abre el detalle de la orden; con `desdeMonitor`, "Volver" regresa a las alarmas con sus filtros. */
  abrirOrden(numeroOrden: number): void {
    this.router.navigate(['/ordenes', numeroOrden], { state: { desdeMonitor: true } });
  }

  aceptar(alarma: Alarma): void {
    abrirAceptarAlarma(this.dialog, alarma).subscribe((aceptada) => {
      if (aceptada) {
        this.notificador.exito(`Alarma de la orden ${aceptada.numeroOrden} aceptada`);
        this.alarmas.reload();
      }
    });
  }

  cambiarEstado(estado: EstadoAlarma | null): void {
    this.navegar({ estado, page: null });
  }

  /** Búsqueda por parte del número: solo dígitos, y se aplica cuando se deja de escribir. */
  buscarNumero(campo: HTMLInputElement): void {
    campo.value = campo.value.replace(/\D/g, '');
    clearTimeout(this.temporizadorBusqueda);
    this.temporizadorBusqueda = setTimeout(
      () => this.navegar({ numeroOrden: campo.value || null, page: null }),
      ESPERA_BUSQUEDA_MS,
    );
  }

  limpiarFiltros(): void {
    clearTimeout(this.temporizadorBusqueda);
    this.navegar({ estado: null, numeroOrden: null, page: null });
  }

  cambiarOrden(sort: Sort): void {
    this.navegar({ sort: sort.direction ? `${sort.active},${sort.direction}` : null, page: null });
  }

  cambiarPagina(evento: PageEvent): void {
    this.navegar({ page: evento.pageIndex || null, size: evento.pageSize });
  }

  /** Junta los avisos de medio segundo en una sola recarga. */
  private programarRecarga(): void {
    if (this.temporizadorRecarga) {
      return;
    }
    this.temporizadorRecarga = setTimeout(() => {
      this.temporizadorRecarga = undefined;
      this.alarmas.reload();
    }, ESPERA_RECARGA_MS);
  }

  /** Cambia los query params (null los saca de la URL). */
  private navegar(cambios: Record<string, string | number | null>): void {
    this.router.navigate([], { queryParams: cambios, queryParamsHandling: 'merge' });
  }
}
