import { computed, Injectable, signal } from '@angular/core';

const CLAVE = 'gaslogix.simulacion';

/** Lo que se simula en los pedidos a la API. Se guarda en el navegador para que sobreviva a un F5. */
export interface Simulacion {
  /** Milisegundos que se espera antes de mandar cada pedido (0 = sin demora). */
  demoraMs: number;
  /** Los pedidos responden 500 sin llegar al backend. */
  error: boolean;
}

const SIN_SIMULACION: Simulacion = { demoraMs: 0, error: false };

/**
 * Herramientas de la página Dev (solo ADMIN): demorar los pedidos para ver el skeleton y simular un error del
 * servidor para ver los mensajes de error. Lo aplica el simulacionInterceptor. Vale solo en este navegador:
 * el backend no se entera y no afecta a otros usuarios.
 */
@Injectable({ providedIn: 'root' })
export class SimulacionService {
  private readonly estado = signal<Simulacion>(this.leer());

  readonly demoraMs = computed(() => this.estado().demoraMs);
  readonly error = computed(() => this.estado().error);
  readonly activa = computed(() => this.estado().demoraMs > 0 || this.estado().error);

  cambiarDemora(demoraMs: number): void {
    this.guardar({ ...this.estado(), demoraMs });
  }

  cambiarError(error: boolean): void {
    this.guardar({ ...this.estado(), error });
  }

  desactivar(): void {
    this.guardar(SIN_SIMULACION);
  }

  private guardar(simulacion: Simulacion): void {
    this.estado.set(simulacion);
    if (simulacion.demoraMs > 0 || simulacion.error) {
      localStorage.setItem(CLAVE, JSON.stringify(simulacion));
    } else {
      localStorage.removeItem(CLAVE);
    }
  }

  private leer(): Simulacion {
    try {
      const guardada = JSON.parse(
        localStorage.getItem(CLAVE) ?? 'null',
      ) as Partial<Simulacion> | null;
      return {
        demoraMs: Math.max(0, Number(guardada?.demoraMs) || 0),
        error: guardada?.error === true,
      };
    } catch {
      return SIN_SIMULACION;
    }
  }
}
