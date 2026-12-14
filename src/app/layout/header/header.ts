import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AlarmasPendientesService } from '../../core/alarmas/alarmas-pendientes.service';
import { AvisoSonoroService } from '../../core/alarmas/aviso-sonoro.service';
import { ROL_ADMIN } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';
import { SimulacionService } from '../../core/dev/simulacion.service';
import { TemaService } from '../../core/tema/tema.service';
import { TiempoRealService } from '../../core/websocket/tiempo-real.service';

/**
 * Barra superior: botón del menú lateral (solo en pantallas chicas), marca, indicador de conexión en vivo, acceso a las alarmas con el contador de pendientes (se
 * actualiza en vivo para todos los usuarios conectados), usuario logueado con su rol y logout.
 */
@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatBadgeModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatTooltipModule,
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly auth = inject(AuthService);
  protected readonly tiempoReal = inject(TiempoRealService);
  protected readonly alarmas = inject(AlarmasPendientesService);
  protected readonly avisoSonoro = inject(AvisoSonoroService);
  protected readonly tema = inject(TemaService);
  private readonly simulacion = inject(SimulacionService);

  /** Aviso de la página Dev: que no quede una demora o un error simulado activado sin querer. */
  protected readonly simulacionVisible = computed(
    () => this.simulacion.activa() && this.auth.tieneRol(ROL_ADMIN),
  );
  protected readonly textoSimulacion = computed(() =>
    [
      this.simulacion.demoraMs() ? `demora de ${this.simulacion.demoraMs() / 1000} s` : '',
      this.simulacion.error() ? 'error del servidor' : '',
    ]
      .filter(Boolean)
      .join(' y '),
  );

  /** En pantallas chicas el menú lateral se oculta y se abre con este botón. */
  readonly botonMenu = input(false);
  readonly alternarMenu = output<void>();
}
