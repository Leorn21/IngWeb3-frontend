import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  template: `
    @if (auth.logueado()) {
      <app-header />
      <main class="contenido">
        <router-outlet />
      </main>
    } @else {
      <router-outlet />
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100%;
    }
    .contenido {
      flex: 1;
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
}
