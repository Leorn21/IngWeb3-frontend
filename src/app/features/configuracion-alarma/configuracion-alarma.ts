import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  effect,
  HostListener,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { COMMA, ENTER, SEMICOLON } from '@angular/cdk/keycodes';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ErrorStateMatcher } from '@angular/material/core';
import { ConfiguracionAlarma } from '../../core/api/configuracion-alarma.models';
import { ConfiguracionAlarmaService } from '../../core/api/configuracion-alarma.service';
import { ROL_ADMIN } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { mensajeDeError } from '../../core/http/api-error';
import { Notificador } from '../../core/http/notificador.service';
import { ConCambiosSinGuardar } from '../../core/navegacion/cambios-sin-guardar.guard';
import { FORMATO_MAIL, maximoDecimales } from '../../shared/formularios/validadores';
import { Skeleton } from '../../shared/skeleton/skeleton';

export const UMBRAL_MINIMO = -50;
export const UMBRAL_MAXIMO = 150;
export const MAXIMO_DESTINATARIOS = 10;

/**
 * Configuración de la alarma de temperatura: umbral y destinatarios del mail. El ADMIN la edita; el operador la ve
 * en solo lectura. Formulario reactivo con validación mientras se escribe y al guardar, los errores del back debajo
 * de su campo, aviso de cambios sin guardar (guard + al cerrar la pestaña) y botón deshabilitado mientras se guarda.
 */
@Component({
  selector: 'app-configuracion-alarma',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    Skeleton,
  ],
  templateUrl: './configuracion-alarma.html',
  styleUrl: './configuracion-alarma.scss',
})
export class ConfiguracionAlarmaPagina implements ConCambiosSinGuardar {
  private readonly servicio = inject(ConfiguracionAlarmaService);
  private readonly notificador = inject(Notificador);

  protected readonly editable = inject(AuthService).tieneRol(ROL_ADMIN);
  protected readonly minimo = UMBRAL_MINIMO;
  protected readonly maximo = UMBRAL_MAXIMO;
  protected readonly maximoDestinatarios = MAXIMO_DESTINATARIOS;
  /** Enter, coma y punto y coma agregan el mail escrito como chip. */
  protected readonly separadores = [ENTER, COMMA, SEMICOLON];

  protected readonly configuracion = rxResource({ stream: () => this.servicio.obtener() });
  protected readonly guardando = signal(false);
  /** Error que no es de un campo (sin conexión, error del servidor). */
  protected readonly errorGeneral = signal<string | null>(null);
  /** Mail escrito que no se pudo agregar como chip (formato, repetido o máximo). */
  protected readonly errorMail = signal<string | null>(null);
  /** El campo de mails se marca en rojo mientras haya un error de mail. */
  protected readonly errorDeMails: ErrorStateMatcher = {
    isErrorState: (control) =>
      this.errorMail() !== null || (!!control?.invalid && !!control?.touched),
  };

  protected readonly form = inject(NonNullableFormBuilder).group({
    umbral: [
      null as number | null,
      [
        Validators.required,
        Validators.min(UMBRAL_MINIMO),
        Validators.max(UMBRAL_MAXIMO),
        maximoDecimales(2),
      ],
    ],
    destinatarios: [[] as string[], Validators.maxLength(MAXIMO_DESTINATARIOS)],
  });

  /** Para mostrar los chips (el valor del control no es una señal). */
  protected readonly mails = signal<string[]>([]);
  protected readonly sinDestinatarios = computed(() => this.mails().length === 0);

  constructor() {
    if (!this.editable) {
      this.form.disable();
    }
    // Cada vez que llega la configuración (al entrar, al reintentar o al guardar) se carga en el formulario
    effect(() => {
      if (this.configuracion.hasValue()) {
        const c = this.configuracion.value();
        untracked(() => this.cargar(c));
      }
    });
  }

  hayCambiosSinGuardar(): boolean {
    return this.editable && this.form.dirty && !this.guardando();
  }

  /** F5 o cerrar la pestaña con cambios: el navegador muestra su propio aviso. */
  @HostListener('window:beforeunload', ['$event'])
  protected avisarAlCerrar(evento: BeforeUnloadEvent): void {
    if (this.hayCambiosSinGuardar()) {
      evento.preventDefault();
    }
  }

  protected agregarMail(evento: MatChipInputEvent): void {
    const texto = evento.value.trim();
    if (!texto) {
      return;
    }
    const nuevos = [...this.mails()];
    // Permite pegar varios mails juntos ("a@x.com, b@y.com")
    for (const parte of texto.split(/[\s,;]+/).filter(Boolean)) {
      const mail = parte.toLowerCase();
      if (!FORMATO_MAIL.test(mail)) {
        this.errorMail.set(`"${parte}" no es un mail válido`);
        return;
      }
      if (nuevos.includes(mail)) {
        this.errorMail.set(`${mail} ya está en la lista`);
        return;
      }
      if (nuevos.length >= MAXIMO_DESTINATARIOS) {
        this.errorMail.set(`Se permiten hasta ${MAXIMO_DESTINATARIOS} destinatarios`);
        return;
      }
      nuevos.push(mail);
    }
    this.cambiarMails(nuevos);
    evento.chipInput.clear();
  }

  protected quitarMail(mail: string): void {
    this.cambiarMails(this.mails().filter((m) => m !== mail));
  }

  protected escribiendoMail(): void {
    this.errorMail.set(null);
  }

  protected guardar(): void {
    if (this.guardando()) {
      return;
    }
    this.errorGeneral.set(null);
    if (this.errorMail()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valores = this.form.getRawValue();
    this.guardando.set(true);
    this.servicio
      .guardar({ umbral: Number(valores.umbral), destinatarios: valores.destinatarios })
      .subscribe({
        next: (guardada) => {
          this.guardando.set(false);
          this.configuracion.set(guardada);
          this.notificador.exito('Configuración de la alarma guardada');
        },
        error: (err: unknown) => {
          this.guardando.set(false);
          this.mostrarErrorDelServidor(err);
        },
      });
  }

  /** Vuelve a los valores guardados. */
  protected descartar(): void {
    if (this.configuracion.hasValue()) {
      this.cargar(this.configuracion.value());
    }
  }

  protected reintentar(): void {
    this.configuracion.reload();
  }

  private cargar(c: ConfiguracionAlarma): void {
    this.form.reset({ umbral: c.umbral, destinatarios: c.destinatarios });
    this.mails.set(c.destinatarios);
    this.errorMail.set(null);
    this.errorGeneral.set(null);
  }

  private cambiarMails(mails: string[]): void {
    const control = this.form.controls.destinatarios;
    control.setValue(mails);
    control.markAsDirty();
    control.markAsTouched();
    this.mails.set(mails);
    this.errorMail.set(null);
  }

  /** Un 400 del back se muestra debajo del campo al que se refiere; el resto, arriba del formulario. */
  private mostrarErrorDelServidor(err: unknown): void {
    const mensaje = mensajeDeError(err);
    if (err instanceof HttpErrorResponse && err.status === 400) {
      if (/umbral/i.test(mensaje)) {
        this.form.controls.umbral.setErrors({ servidor: mensaje });
        this.form.controls.umbral.markAsTouched();
        return;
      }
      if (/mail|destinatario/i.test(mensaje)) {
        this.errorMail.set(mensaje);
        return;
      }
    }
    this.errorGeneral.set(mensaje);
  }
}
