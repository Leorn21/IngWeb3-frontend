import { Injectable, signal } from '@angular/core';

/** Clave en localStorage; index.html la lee antes de que arranque Angular, para no mostrar un destello claro. */
export const CLAVE_TEMA = 'gaslogix.tema';
const CLASE_OSCURO = 'tema-oscuro';

/**
 * Modo claro u oscuro. La primera vez sigue la preferencia del sistema operativo; cuando el usuario elige con el
 * botón del header, se recuerda en el navegador. Pone la clase `tema-oscuro` en <html>: styles.scss cambia el
 * color-scheme (Material) y los design tokens propios.
 */
@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly oscuroActual = signal(this.temaInicial());
  readonly oscuro = this.oscuroActual.asReadonly();

  constructor() {
    this.aplicar(this.oscuroActual());
  }

  alternar(): void {
    const oscuro = !this.oscuroActual();
    // Primero la clase y después la señal: así lo que se recalcula con la señal (los gráficos) ya lee los
    // colores nuevos
    this.aplicar(oscuro);
    this.oscuroActual.set(oscuro);
    localStorage.setItem(CLAVE_TEMA, oscuro ? 'oscuro' : 'claro');
  }

  private aplicar(oscuro: boolean): void {
    document.documentElement.classList.toggle(CLASE_OSCURO, oscuro);
  }

  private temaInicial(): boolean {
    const guardado = localStorage.getItem(CLAVE_TEMA);
    if (guardado) {
      return guardado === 'oscuro';
    }
    // Sin matchMedia (por ejemplo, en los tests) arranca en claro
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}
