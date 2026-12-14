import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/**
 * Página 404: una dirección que no corresponde a ninguna pantalla. Antes se redirigía al inicio sin avisar; así
 * el usuario sabe que el link estaba mal y puede volver.
 */
@Component({
  selector: 'app-no-encontrada',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './no-encontrada.html',
  styleUrl: './no-encontrada.scss',
})
export class NoEncontrada {
  private readonly location = inject(Location);
  protected readonly direccion = inject(Router).url;

  volver(): void {
    this.location.back();
  }
}
