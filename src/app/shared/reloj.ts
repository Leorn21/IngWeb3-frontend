import { effect, Signal, signal } from '@angular/core';

/**
 * Hora actual (ms) que avanza cada segundo mientras `activo()` sea true; si no, no hay temporizador.
 * Se crea en el constructor de un componente: al salir de la pantalla el effect se destruye y el
 * temporizador se apaga. Un solo reloj por pantalla, en lugar de uno por fila.
 */
export function relojPorSegundo(activo: () => boolean): Signal<number> {
  const ahora = signal(Date.now());
  effect((onCleanup) => {
    if (!activo()) {
      return;
    }
    ahora.set(Date.now());
    const id = setInterval(() => ahora.set(Date.now()), 1000);
    onCleanup(() => clearInterval(id));
  });
  return ahora.asReadonly();
}
