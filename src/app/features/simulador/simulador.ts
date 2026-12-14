import { DatePipe, DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import {
  CierreRespuesta,
  LecturaRespuesta,
  OrdenSap,
  PesajeInicialRespuesta,
} from '../../core/api/circuito.models';
import { CircuitoService } from '../../core/api/circuito.service';
import { ConfiguracionAlarmaService } from '../../core/api/configuracion-alarma.service';
import { Conciliacion as DatosConciliacion } from '../../core/api/ordenes.models';
import { mensajeDeError } from '../../core/http/api-error';
import { ConCambiosSinGuardar } from '../../core/navegacion/cambios-sin-guardar.guard';
import { DatosConfirmacion } from '../../shared/confirmacion/confirmacion';
import { textoEstado } from '../../shared/ordenes/estado-orden';
import { ConciliacionOrden } from '../ordenes/detalle/conciliacion/conciliacion';
import { Recepcion } from './recepcion/recepcion';

const INTERVALO_LECTURAS_MS = 1000;
const LECTURAS_VISIBLES = 5;

/**
 * Simulador del recorrido completo de una orden, solo para el ADMIN: hace de SAP, de la balanza y del sistema de
 * carga usando la API real. Cada paso se habilita cuando termina el anterior y no se puede volver atrás, igual
 * que los estados de la orden. Lo que crea es real: lo ven el monitor y el inicio, y una temperatura alta dispara
 * una alarma (con su mail).
 */
@Component({
  selector: 'app-simulador',
  imports: [
    DatePipe,
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatStepperModule,
    ConciliacionOrden,
    Recepcion,
  ],
  templateUrl: './simulador.html',
  styleUrl: './simulador.scss',
})
export class Simulador implements ConCambiosSinGuardar {
  private readonly circuito = inject(CircuitoService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly stepper = viewChild.required(MatStepper);
  private readonly recepcion = viewChild(Recepcion);
  private readonly configuracionService = inject(ConfiguracionAlarmaService);

  /** Umbral actual de la alarma, para el texto de ayuda y el botón de temperatura alta. */
  protected readonly configuracionAlarma = rxResource({
    stream: () => this.configuracionService.obtener(),
  });
  protected readonly umbral = computed(() =>
    this.configuracionAlarma.hasValue() ? this.configuracionAlarma.value().umbral : null,
  );

  // Lo que se va logrando en cada paso (null = todavía no)
  protected readonly numeroOrden = signal<number | null>(null);
  protected readonly preset = signal<number | null>(null);
  protected readonly pesaje = signal<PesajeInicialRespuesta | null>(null);
  protected readonly presetValidado = signal<number | null>(null);
  protected readonly lecturas = signal<LecturaRespuesta[]>([]);
  protected readonly cierre = signal<CierreRespuesta | null>(null);
  protected readonly conciliacion = signal<DatosConciliacion | null>(null);

  /** Un pedido a la vez: deshabilita los botones mientras espera. */
  protected readonly enviando = signal(false);
  /** Error del último pedido; se muestra en el paso actual. */
  protected readonly error = signal<string | null>(null);
  protected readonly automatico = signal(false);
  private temporizador: ReturnType<typeof setTimeout> | undefined;

  protected readonly ultimaLectura = computed(() => this.lecturas().at(-1) ?? null);
  protected readonly masaCargada = computed(() => this.ultimaLectura()?.masaAcumulada ?? 0);
  protected readonly presetAlcanzado = computed(() => {
    const preset = this.presetValidado();
    return preset !== null && this.masaCargada() >= preset;
  });
  protected readonly porcentajeCarga = computed(() => {
    const preset = this.presetValidado();
    return preset ? Math.min(100, (this.masaCargada() / preset) * 100) : 0;
  });
  protected readonly lecturasVisibles = computed(() =>
    this.lecturas().slice(-LECTURAS_VISIBLES).reverse(),
  );
  protected readonly guardadasEnDetalle = computed(
    () => this.lecturas().filter((l) => l.guardadoEnDetalle).length,
  );

  protected readonly formPesaje = this.fb.group({
    tara: [40000, [Validators.required, Validators.min(1)]],
  });
  protected readonly formPassword = this.fb.group({
    password: [
      null as number | null,
      [Validators.required, Validators.min(10000), Validators.max(99999)],
    ],
  });
  protected readonly formLectura = this.fb.group({
    caudal: [3000, [Validators.required, Validators.min(1)]],
    densidad: [0.54, [Validators.required, Validators.min(0)]],
    temperatura: [18, Validators.required],
    kgPorLectura: [500, [Validators.required, Validators.min(1)]],
  });
  protected readonly formPesajeFinal = this.fb.group({
    pesajeFinal: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.detenerAutomatico());
  }

  hayCambiosSinGuardar(): boolean {
    const enCurso = this.numeroOrden() !== null && this.conciliacion() === null;
    const recepcionEmpezada = this.numeroOrden() === null && !!this.recepcion()?.form.dirty;
    return enCurso || recepcionEmpezada;
  }

  avisoAlSalir(): DatosConfirmacion {
    const numero = this.numeroOrden();
    if (numero === null) {
      return {
        titulo: 'La orden no se envió',
        mensaje: 'Si salís ahora se pierden los datos que cargaste en la recepción.',
      };
    }
    return {
      titulo: 'El recorrido no terminó',
      mensaje:
        `La orden ${numero} queda en el estado al que llegó y se sigue viendo en el monitor, ` +
        'pero este recorrido no se puede retomar desde acá.',
      confirmar: 'Salir',
      cancelar: 'Quedarme',
    };
  }

  @HostListener('window:beforeunload', ['$event'])
  protected avisarAlCerrar(evento: BeforeUnloadEvent): void {
    if (this.hayCambiosSinGuardar()) {
      evento.preventDefault();
    }
  }

  // Punto 1: SAP manda la orden
  protected recibirOrden(orden: OrdenSap): void {
    this.ejecutar(this.circuito.recibirOrden(orden), () => {
      this.numeroOrden.set(orden.numeroOrden);
      this.preset.set(orden.preset);
    });
  }

  // Punto 2: la balanza manda la tara; el back genera la contraseña
  protected registrarTara(): void {
    if (this.validar(this.formPesaje)) {
      const tara = Number(this.formPesaje.getRawValue().tara);
      this.ejecutar(this.circuito.pesajeInicial(this.numero(), tara), (r) => this.pesaje.set(r));
    }
  }

  protected usarPasswordGenerada(): void {
    this.formPassword.setValue({ password: this.pesaje()?.passwordActivacion ?? null });
  }

  // Punto 3.a: el sistema de carga valida la contraseña y recibe el preset
  protected validarPassword(): void {
    if (this.validar(this.formPassword)) {
      const password = Number(this.formPassword.getRawValue().password);
      this.ejecutar(this.circuito.validarPassword(this.numero(), password), (preset) =>
        this.presetValidado.set(preset),
      );
    }
  }

  /** Lleva la temperatura de la próxima lectura por encima del umbral, para ver la alarma. */
  protected temperaturaAlta(): void {
    const umbral = this.umbral();
    if (umbral !== null) {
      this.formLectura.controls.temperatura.setValue(Math.ceil(umbral) + 5);
    }
  }

  // Punto 3.b: el caudalímetro manda una lectura
  protected enviarLectura(): void {
    if (this.enviando() || this.presetAlcanzado() || !this.validar(this.formLectura)) {
      this.detenerAutomatico();
      return;
    }
    const v = this.formLectura.getRawValue();
    const preset = this.presetValidado() ?? Number.MAX_VALUE;
    // La masa siempre crece y no pasa el preset: ahí el sistema de carga corta la bomba
    const masa = redondear(Math.min(preset, this.masaCargada() + Number(v.kgPorLectura)), 2);
    // Una variación chica para que los gráficos del detalle no sean una línea recta
    const lectura = {
      masaAcumulada: masa,
      densidad: Number(v.densidad),
      temperatura: redondear(Number(v.temperatura) + variacion(0.3), 1),
      caudal: redondear(Number(v.caudal) + variacion(50), 0),
    };
    this.ejecutar(
      this.circuito.enviarLectura(this.numero(), lectura),
      (r) => {
        this.lecturas.update((lista) => [...lista, r]);
        if (this.automatico() && !this.presetAlcanzado()) {
          this.temporizador = setTimeout(() => this.enviarLectura(), INTERVALO_LECTURAS_MS);
        } else {
          this.automatico.set(false);
        }
      },
      () => this.detenerAutomatico(),
      false,
    );
  }

  protected iniciarAutomatico(): void {
    this.automatico.set(true);
    this.enviarLectura();
  }

  protected detenerAutomatico(): void {
    this.automatico.set(false);
    clearTimeout(this.temporizador);
  }

  protected irAlCierre(): void {
    this.detenerAutomatico();
    this.avanzar();
  }

  // Punto 4: cierre de la orden
  protected cerrar(): void {
    this.ejecutar(this.circuito.cerrar(this.numero()), (r) => {
      this.cierre.set(r);
      // Pesaje final sugerido: tara + lo cargado + 100 kg de diferencia (como el ejemplo de la consigna)
      const tara = this.pesaje()?.tara ?? 0;
      this.formPesajeFinal.setValue({
        pesajeFinal: redondear(tara + r.ultimaMasaAcumulada + 100, 0),
      });
    });
  }

  // Punto 5: la balanza manda el pesaje final y el back devuelve la conciliación
  protected registrarPesajeFinal(): void {
    if (this.validar(this.formPesajeFinal)) {
      const pesajeFinal = Number(this.formPesajeFinal.getRawValue().pesajeFinal);
      this.ejecutar(this.circuito.pesajeFinal(this.numero(), pesajeFinal), (c) =>
        this.conciliacion.set(c),
      );
    }
  }

  protected nuevoRecorrido(): void {
    this.detenerAutomatico();
    for (const s of [
      this.numeroOrden,
      this.preset,
      this.pesaje,
      this.presetValidado,
      this.cierre,
    ]) {
      s.set(null);
    }
    this.conciliacion.set(null);
    this.lecturas.set([]);
    this.error.set(null);
    this.formPesaje.reset();
    this.formPassword.reset();
    this.formLectura.reset();
    this.formPesajeFinal.reset();
    this.recepcion()?.form.reset();
    this.stepper().reset();
  }

  protected textoEstado(estado: number): string {
    return textoEstado(estado);
  }

  /**
   * Hace el pedido de un paso: marca que se está enviando, guarda el error si falla y, si sale bien, ejecuta
   * `listo` y (salvo las lecturas, que se quedan en su paso) pasa al paso siguiente.
   */
  private ejecutar<T>(
    pedido: Observable<T>,
    listo: (respuesta: T) => void,
    alFallar?: () => void,
    avanzar = true,
  ): void {
    if (this.enviando()) {
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    pedido.subscribe({
      next: (respuesta) => {
        this.enviando.set(false);
        listo(respuesta);
        if (avanzar) {
          this.avanzar();
        }
      },
      error: (err: unknown) => {
        this.enviando.set(false);
        this.error.set(mensajeDeError(err));
        alFallar?.();
      },
    });
  }

  /**
   * El paso se marca completo con un binding ([completed]): hay que esperar a que Angular lo actualice antes de
   * pedirle al stepper que avance, por eso el setTimeout.
   */
  private avanzar(): void {
    setTimeout(() => this.stepper().next());
  }

  private validar(form: { invalid: boolean; markAllAsTouched(): void }): boolean {
    if (form.invalid) {
      form.markAllAsTouched();
      return false;
    }
    return true;
  }

  private numero(): number {
    return this.numeroOrden() ?? 0;
  }
}

function redondear(valor: number, decimales: number): number {
  const factor = 10 ** decimales;
  return Math.round(valor * factor) / factor;
}

/** Número al azar entre -maximo y +maximo. */
function variacion(maximo: number): number {
  return (Math.random() * 2 - 1) * maximo;
}
