import { Component, input } from '@angular/core';

/**
 * Bloque gris con brillo que ocupa el lugar de un dato mientras carga (skeleton loading). Se usa con la forma de lo
 * que va a aparecer: renglones de texto, una celda, una tarjeta o un gráfico. Da mejor sensación de velocidad que un
 * spinner porque la pantalla ya tiene su estructura.
 *
 * Es decorativo (`aria-hidden`): el contenedor que lo usa avisa "Cargando…" a los lectores de pantalla.
 *
 * `<app-skeleton ancho="60%" alto="20px" />` · `<app-skeleton redondo alto="24px" ancho="24px" />`
 */
@Component({
  selector: 'app-skeleton',
  template: '',
  host: {
    'aria-hidden': 'true',
    '[style.width]': 'ancho()',
    '[style.height]': 'alto()',
    '[class.redondo]': 'redondo()',
  },
  styleUrl: './skeleton.scss',
})
export class Skeleton {
  readonly ancho = input('100%');
  readonly alto = input('1em');
  readonly redondo = input(false, { transform: (v: boolean | '') => v === '' || v });
}
