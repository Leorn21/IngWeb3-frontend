import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../core/auth/auth.service';
import { TiempoRealService } from '../../core/websocket/tiempo-real.service';

/**
 * Barra superior: marca, indicador de conexión en vivo, usuario logueado con su rol y logout. Más adelante se
 * suma el contador de alarmas pendientes (09).
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatToolbarModule, MatTooltipModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly auth = inject(AuthService);
  protected readonly tiempoReal = inject(TiempoRealService);
}
