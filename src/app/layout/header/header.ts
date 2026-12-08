import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';

/**
 * Barra superior de la app. En los tickets siguientes se suman el usuario y el logout (02),
 * el indicador de conexión en vivo (06) y el contador de alarmas pendientes (09).
 */
@Component({
  selector: 'app-header',
  imports: [RouterLink, MatToolbarModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {}
