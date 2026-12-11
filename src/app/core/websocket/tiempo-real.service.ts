import { effect, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RxStomp, RxStompState } from '@stomp/rx-stomp';
import { map, Observable, share, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Alarma } from '../api/alarmas.models';
import { OrdenListado } from '../api/ordenes.models';
import { AuthService } from '../auth/auth.service';

const TOPIC_ORDENES = '/topic/ordenes';
const TOPIC_ALARMAS = '/topic/alarmas';
/** Si se corta la conexión, se reintenta cada 5 s. */
const ESPERA_RECONEXION_MS = 5000;

/**
 * Conexión STOMP por WebSocket con el backend. Se conecta mientras hay sesión y se desconecta en el logout.
 * El token va en el frame CONNECT: el navegador no puede mandar el header Authorization al abrir el WebSocket.
 */
@Injectable({ providedIn: 'root' })
export class TiempoRealService {
  private readonly auth = inject(AuthService);
  private readonly rxStomp = new RxStomp();

  /** true mientras la conexión está abierta (indicador "En vivo" del header). */
  readonly conectado = toSignal(
    this.rxStomp.connectionState$.pipe(map((estado) => estado === RxStompState.OPEN)),
    { initialValue: false },
  );

  /** Cada orden que recibe una lectura o cambia de estado, con los mismos datos que el monitor. */
  readonly ordenes$: Observable<OrdenListado> = this.rxStomp
    .watch(TOPIC_ORDENES)
    .pipe(map((mensaje) => JSON.parse(mensaje.body) as OrdenListado));

  /**
   * Cada alarma que se crea (estado PENDIENTE) o se acepta (ACEPTADA), con los mismos datos que el listado de
   * alarmas. share(): el contador del header y las pantallas abiertas usan una sola suscripción al topic.
   */
  readonly alarmas$: Observable<Alarma> = this.rxStomp.watch(TOPIC_ALARMAS).pipe(
    map((mensaje) => JSON.parse(mensaje.body) as Alarma),
    share(),
  );

  /**
   * Avisa cuando la conexión vuelve después de un corte. Los mensajes del corte se perdieron: las pantallas
   * vuelven a pedir sus datos al back.
   */
  private readonly reconexion = new Subject<void>();
  readonly reconectado$ = this.reconexion.asObservable();
  private conexionesAbiertas = 0;

  constructor() {
    this.rxStomp.connectionState$.subscribe((estado) => {
      if (estado === RxStompState.OPEN && this.conexionesAbiertas++ > 0) {
        this.reconexion.next();
      }
    });

    this.rxStomp.configure({
      brokerURL: urlWebSocket(),
      // Antes de cada intento (también al reconectar) toma el token vigente
      beforeConnect: (cliente) => {
        cliente.configure({ connectHeaders: { Authorization: `Bearer ${this.auth.token}` } });
      },
      reconnectDelay: ESPERA_RECONEXION_MS,
    });

    effect(() => {
      if (this.auth.logueado()) {
        this.rxStomp.activate();
      } else {
        void this.rxStomp.deactivate();
      }
    });
  }
}

/** URL absoluta del WebSocket a partir de la ruta relativa: mismo host que el front (ws:// o wss://). */
function urlWebSocket(): string {
  const protocolo = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocolo}//${location.host}${environment.wsUrl}`;
}
