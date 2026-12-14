import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatSidenavModule } from '@angular/material/sidenav';
import { map } from 'rxjs';
import { AuthService } from './core/auth/auth.service';
import { TemaService } from './core/tema/tema.service';
import { Header } from './layout/header/header';
import { MenuLateral } from './layout/menu-lateral/menu-lateral';

/** Por debajo de este ancho el menú lateral se oculta y se abre con el botón del header. */
const PANTALLA_CHICA = '(max-width: 959.98px)';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, MenuLateral, MatSidenavModule],
  template: `
    @if (auth.logueado()) {
      <app-header [botonMenu]="pantallaChica()" (alternarMenu)="menu.toggle()" />
      <mat-sidenav-container class="cuerpo">
        <mat-sidenav
          #menu
          class="lateral"
          [mode]="pantallaChica() ? 'over' : 'side'"
          [opened]="!pantallaChica()"
        >
          <app-menu-lateral (navego)="pantallaChica() && menu.close()" />
        </mat-sidenav>
        <mat-sidenav-content>
          <main class="contenido">
            <router-outlet />
          </main>
        </mat-sidenav-content>
      </mat-sidenav-container>
    } @else {
      <router-outlet />
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .cuerpo {
      flex: 1;
    }
    .lateral {
      width: 220px;
      border-right: 1px solid var(--mat-sys-outline-variant);
      border-radius: 0;
    }
    .contenido {
      padding: 24px;
      box-sizing: border-box;
      width: 100%;
      max-width: 1400px;
      margin: 0 auto;
    }
  `,
})
export class App {
  protected readonly auth = inject(AuthService);
  // Se crea al arrancar (también en el login), para aplicar el tema guardado
  private readonly tema = inject(TemaService);
  protected readonly pantallaChica = toSignal(
    inject(BreakpointObserver)
      .observe(PANTALLA_CHICA)
      .pipe(map((r) => r.matches)),
    { initialValue: false },
  );
}
