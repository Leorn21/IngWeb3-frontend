import { Injectable, signal } from '@angular/core';

const CLAVE = 'gaslogix.sonido-alarmas';

/** Dos tonos cortos (Hz y segundos desde el inicio): suena como una alerta y no como un error del sistema. */
const TONOS = [
  { frecuencia: 880, inicio: 0 },
  { frecuencia: 660, inicio: 0.22 },
];
const DURACION_TONO_S = 0.18;

/**
 * Aviso de alarma nueva además del toast: un sonido corto y, si la pestaña está en segundo plano, una
 * notificación del sistema. El sonido se genera con la Web Audio API (no hace falta ningún archivo de audio) y se
 * puede silenciar desde el header; la elección se guarda en el navegador.
 *
 * Los navegadores solo dejan sonar una página después de que el usuario hizo algo en ella (un click, una tecla):
 * si se recarga y no se toca nada, el primer sonido puede no oírse. La notificación pide permiso una sola vez.
 */
@Injectable({ providedIn: 'root' })
export class AvisoSonoroService {
  private readonly activo = signal(localStorage.getItem(CLAVE) !== 'no');
  /** Sonido de alarmas activado (por defecto, sí). */
  readonly sonidoActivo = this.activo.asReadonly();

  private audio: AudioContext | null = null;

  alternarSonido(): void {
    const activo = !this.activo();
    this.activo.set(activo);
    localStorage.setItem(CLAVE, activo ? 'si' : 'no');
    if (activo) {
      // El click del usuario habilita el audio: se aprovecha para probar el sonido y pedir el permiso
      this.sonar();
      this.pedirPermisoNotificaciones();
    }
  }

  /** Llega una alarma nueva: sonido (si está activo) y notificación (si la pestaña no está a la vista). */
  avisar(titulo: string, texto: string): void {
    if (this.activo()) {
      this.sonar();
    }
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(titulo, { body: texto, icon: 'gaslogix-icono.svg', tag: 'gaslogix-alarma' });
    }
  }

  /** Se llama desde un click (login o botón de sonido): ahí el navegador permite mostrar el pedido. */
  pedirPermisoNotificaciones(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      void Notification.requestPermission();
    }
  }

  private sonar(): void {
    if (typeof AudioContext === 'undefined') {
      return;
    }
    this.audio ??= new AudioContext();
    void this.audio.resume();
    const ahora = this.audio.currentTime;
    for (const tono of TONOS) {
      const oscilador = this.audio.createOscillator();
      const volumen = this.audio.createGain();
      oscilador.type = 'sine';
      oscilador.frequency.value = tono.frecuencia;
      // Sube y baja suave para que no haga "click"
      volumen.gain.setValueAtTime(0, ahora + tono.inicio);
      volumen.gain.linearRampToValueAtTime(0.25, ahora + tono.inicio + 0.02);
      volumen.gain.linearRampToValueAtTime(0, ahora + tono.inicio + DURACION_TONO_S);
      oscilador.connect(volumen).connect(this.audio.destination);
      oscilador.start(ahora + tono.inicio);
      oscilador.stop(ahora + tono.inicio + DURACION_TONO_S);
    }
  }
}
