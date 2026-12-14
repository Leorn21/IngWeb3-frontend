import { Component, inject, input, signal, viewChild } from '@angular/core';
import {
  FormGroupDirective,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AvisoSonoroService } from '../../core/alarmas/aviso-sonoro.service';
import { AuthService } from '../../core/auth/auth.service';
import { mensajeDeError } from '../../core/http/api-error';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly avisoSonoro = inject(AvisoSonoroService);

  /** Query params: ?motivo=expirada (sesión vencida) y ?volver=/ruta (a dónde ir después). */
  readonly motivo = input<string>();
  readonly volver = input<string>();

  readonly form = inject(NonNullableFormBuilder).group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  private readonly formDirective = viewChild.required(FormGroupDirective);

  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);
  readonly verPassword = signal(false);

  ingresar(): void {
    if (this.form.invalid || this.enviando()) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.error.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        // El click de "Ingresar" habilita el pedido de permiso para las notificaciones de alarma
        this.avisoSonoro.pedirPermisoNotificaciones();
        const destino = this.volver()?.startsWith('/') ? this.volver()! : '/inicio';
        this.router.navigateByUrl(destino);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDeError(err));
        this.enviando.set(false);
        // Limpia la contraseña sin dejar el formulario como enviado (si no, se marca en rojo)
        this.formDirective().resetForm({
          username: this.form.controls.username.value,
          password: '',
        });
      },
    });
  }
}
