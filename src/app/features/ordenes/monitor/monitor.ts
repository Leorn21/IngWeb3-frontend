import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, input, untracked } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort, SortDirection } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FiltroOrdenes, OrdenListado } from '../../../core/api/ordenes.models';
import { OrdenesService } from '../../../core/api/ordenes.service';
import { TiempoRealService } from '../../../core/websocket/tiempo-real.service';
import { EtaPipe, TranscurridoPipe } from '../../../shared/carga/carga.pipes';
import {
  ESTADO_CON_PESAJE_INICIAL,
  ESTADO_FINALIZADA,
  ESTADOS_ORDEN,
  EstadoOrdenPipe,
} from '../../../shared/ordenes/estado-orden';
import { ANCLA_CONCILIACION } from '../../../shared/ordenes/conciliacion';
import { CalendarioEnCastellano } from '../../../shared/calendario-es';
import { aDiaIso, deDiaIso } from '../../../shared/fechas';
import { PaginadorEnCastellano } from '../../../shared/paginador-es';
import { cambioEnMonitor } from '../../../shared/ordenes/tiempo-real';
import { relojPorSegundo } from '../../../shared/reloj';
import { Skeleton } from '../../../shared/skeleton/skeleton';

const TAMANIO_POR_DEFECTO = 20;
/** Espera después de la última tecla antes de buscar por número, para no pedir una página por dígito. */
const ESPERA_BUSQUEDA_MS = 400;
/** Espera antes de recargar la página por un aviso del WebSocket (junta varios avisos en un pedido). */
const ESPERA_RECARGA_MS = 1000;

/**
 * Monitor de órdenes. Filtros, orden y página viven en la URL
 * (?estado=2&numeroOrden=4189&desde=2026-12-10&hasta=2026-12-12&page=1&size=20&sort=estado,asc):
 * sobreviven a un F5 y a volver desde el detalle. Cada cambio navega y la URL vuelve a pedir la página.
 */
@Component({
  selector: 'app-monitor',
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    EstadoOrdenPipe,
    EtaPipe,
    TranscurridoPipe,
    RouterLink,
    MatButtonModule,
    MatDatepickerModule,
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
  providers: [
    { provide: MatPaginatorIntl, useClass: PaginadorEnCastellano },
    // Calendario del rango de fechas: lunes primero, fechas dd/mm/aaaa y textos en castellano
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'es-AR' },
    { provide: MatDatepickerIntl, useClass: CalendarioEnCastellano },
  ],
  templateUrl: './monitor.html',
  styleUrl: './monitor.scss',
})
export class Monitor {
  private readonly ordenesService = inject(OrdenesService);
  private readonly router = inject(Router);

  // Query params (withComponentInputBinding)
  readonly estado = input<string>();
  readonly numeroOrden = input<string>();
  readonly desde = input<string>();
  readonly hasta = input<string>();
  readonly page = input<string>();
  readonly size = input<string>();
  readonly sort = input<string>();

  /** Rango de la carga prevista en el calendario; se aplica al cerrarlo (ver aplicarRango). */
  protected readonly rango = new FormGroup({
    desde: new FormControl<Date | null>(null),
    hasta: new FormControl<Date | null>(null),
  });
  private temporizadorBusqueda?: ReturnType<typeof setTimeout>;

  protected readonly estadoFinalizada = ESTADO_FINALIZADA;
  protected readonly anclaConciliacion = ANCLA_CONCILIACION;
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
    numeroOrden: this.numeroOrden() || null,
    desde: this.desde() || null,
    hasta: this.hasta() || null,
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

  protected readonly hayFiltros = computed(() => {
    const f = this.filtro();
    return f.estado !== null || f.numeroOrden !== null || f.desde !== null || f.hasta !== null;
  });

  // Tiempo real: órdenes que llegan por WebSocket
  private readonly tiempoReal = inject(TiempoRealService);
  /** Órdenes que después de recargar siguieron sin aparecer en la página (número → estado). */
  private readonly fueraDePagina = new Map<number, number>();
  /** Órdenes que pidieron una recarga que todavía no salió (se juntan durante la espera). */
  private readonly pendientes = new Map<number, number>();
  /** Órdenes que pidieron la recarga en curso: al terminar se ve si aparecieron en la página. */
  private readonly enRecarga = new Map<number, number>();
  private temporizadorRecarga?: ReturnType<typeof setTimeout>;

  constructor() {
    // El calendario muestra el rango de la URL (al entrar, con F5 o al limpiar los filtros)
    effect(() => {
      const f = this.filtro();
      this.rango.setValue({ desde: deDiaIso(f.desde), hasta: deDiaIso(f.hasta) });
      // Con otro filtro, orden o página, lo que estaba fuera de la página puede estar adentro
      this.fueraDePagina.clear();
      this.enRecarga.clear();
    });

    // Al terminar una recarga: las órdenes que la pidieron y no aparecieron quedan anotadas como fuera de la página
    effect(() => {
      const numeros = new Set(this.filas().map((f) => f.numeroOrden));
      if (this.ordenes.isLoading()) {
        return;
      }
      untracked(() => {
        this.enRecarga.forEach((estado, numero) => {
          if (!numeros.has(numero)) {
            this.fueraDePagina.set(numero, estado);
          }
        });
        this.enRecarga.clear();
      });
    });

    this.tiempoReal.ordenes$.pipe(takeUntilDestroyed()).subscribe((orden) => this.recibir(orden));
    // Después de un corte se perdieron mensajes: se vuelve a pedir la página
    this.tiempoReal.reconectado$.pipe(takeUntilDestroyed()).subscribe(() => this.ordenes.reload());
    inject(DestroyRef).onDestroy(() => clearTimeout(this.temporizadorRecarga));
  }

  /** Una orden que llegó por WebSocket: se actualiza su fila, se recarga la página o se ignora. */
  private recibir(orden: OrdenListado): void {
    if (!this.ordenes.hasValue()) {
      return;
    }
    const cambio = cambioEnMonitor(this.filas(), orden, this.filtro(), this.fueraDePagina);
    if (cambio.accion === 'actualizar') {
      // Durante una recarga no se toca la página: cambiarla cancelaría el pedido, y la recarga ya trae lo nuevo
      if (!this.ordenes.isLoading()) {
        this.ordenes.update((pagina) => pagina && { ...pagina, content: cambio.filas });
      }
    } else if (cambio.accion === 'recargar') {
      if (!this.filas().some((f) => f.numeroOrden === orden.numeroOrden)) {
        this.pendientes.set(orden.numeroOrden, orden.estado);
      }
      this.programarRecarga();
    }
  }

  /** Junta los avisos de un segundo en una sola recarga (varias órdenes nuevas seguidas = un pedido). */
  private programarRecarga(): void {
    if (this.temporizadorRecarga) {
      return;
    }
    this.temporizadorRecarga = setTimeout(() => {
      this.temporizadorRecarga = undefined;
      this.pendientes.forEach((estado, numero) => this.enRecarga.set(numero, estado));
      this.pendientes.clear();
      this.ordenes.reload();
    }, ESPERA_RECARGA_MS);
  }

  cambiarEstado(estado: number | null): void {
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

  /**
   * Se aplica al elegir el "hasta" y al cerrar el calendario (por si se eligió solo el "desde"). Elegir
   * el "desde" solo no pide nada: el rango está a medio elegir. Una segunda llamada con el mismo rango
   * no hace nada, porque la URL no cambia.
   */
  aplicarRango(): void {
    const { desde, hasta } = this.rango.value;
    this.navegar({
      desde: desde ? aDiaIso(desde) : null,
      hasta: hasta ? aDiaIso(hasta) : null,
      page: null,
    });
  }

  limpiarFiltros(): void {
    clearTimeout(this.temporizadorBusqueda);
    this.navegar({ estado: null, numeroOrden: null, desde: null, hasta: null, page: null });
  }

  cambiarOrden(sort: Sort): void {
    this.navegar({ sort: sort.direction ? `${sort.active},${sort.direction}` : null, page: null });
  }

  cambiarPagina(evento: PageEvent): void {
    this.navegar({ page: evento.pageIndex || null, size: evento.pageSize });
  }

  /** Abre el detalle. `desdeMonitor` le avisa al detalle que "Volver" puede regresar con estos filtros. */
  abrir(numeroOrden: number): void {
    this.router.navigate(['/ordenes', numeroOrden], { state: { desdeMonitor: true } });
  }

  /** Cambia los query params (null los saca de la URL). Al filtrar u ordenar se vuelve a la página 0. */
  private navegar(cambios: Record<string, string | number | null>): void {
    this.router.navigate([], { queryParams: cambios, queryParamsHandling: 'merge' });
  }
}
