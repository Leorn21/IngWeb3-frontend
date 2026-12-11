import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AlarmasPendientesService } from '../../core/alarmas/alarmas-pendientes.service';
import { AuthService } from '../../core/auth/auth.service';
import { TiempoRealService } from '../../core/websocket/tiempo-real.service';

/**
 * Barra superior: marca, indicador de conexión en vivo, acceso a las alarmas con el contador de pendientes (se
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
}
