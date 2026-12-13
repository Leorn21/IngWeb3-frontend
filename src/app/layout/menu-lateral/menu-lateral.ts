import { Component, computed, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { AlarmasPendientesService } from '../../core/alarmas/alarmas-pendientes.service';
import { ROL_ADMIN } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';

/** Menú de navegación de la izquierda: Inicio, Órdenes, Alarmas (con el contador de pendientes) y Dev (solo ADMIN). */
@Component({
  selector: 'app-menu-lateral',
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatListModule],
  templateUrl: './menu-lateral.html',
  styleUrl: './menu-lateral.scss',
})
export class MenuLateral {
  protected readonly alarmas = inject(AlarmasPendientesService);
  private readonly auth = inject(AuthService);
  protected readonly esAdmin = computed(() => this.auth.tieneRol(ROL_ADMIN));

  /** Se eligió una opción: en pantallas chicas el menú se cierra. */
  readonly navego = output<void>();
}
