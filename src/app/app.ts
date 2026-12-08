import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  template: `
    <app-header />
    <main class="contenido">
      <router-outlet />
    </main>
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
export class App {}
