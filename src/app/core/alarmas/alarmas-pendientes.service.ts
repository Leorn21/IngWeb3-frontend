import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AlarmasService } from '../api/alarmas.service';
import { AuthService } from '../auth/auth.service';
import { TiempoRealService } from '../websocket/tiempo-real.service';
import { AvisoSonoroService } from './aviso-sonoro.service';
import { textoAvisoAlarma } from '../../shared/alarmas/alarmas';

/** El aviso de alarma nueva queda 10 s (o hasta que se cierre o se toque "Ver"). */
const DURACION_AVISO_MS = 10000;

/**
 * Contador de alarmas pendientes del header y aviso (toast) cuando llega una alarma nueva.
 *
 * El contador se pide al back al iniciar sesión, al reconectar el WebSocket y con cada alarma que llega por
 * /topic/alarmas (creada o aceptada, por cualquier usuario). Pedirlo en lugar de sumar y restar evita que se
 * desfase si se pierde un mensaje; las alarmas son pocas, así que el pedido extra no pesa.
 */
@Injectable({ providedIn: 'root' })
export class AlarmasPendientesService {
  private readonly alarmasService = inject(AlarmasService);
  private readonly auth = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly tiempoReal = inject(TiempoRealService);
  private readonly avisoSonoro = inject(AvisoSonoroService);

  private readonly total = signal<number | null>(null);
  /** Alarmas pendientes; null hasta saberlo (o sin sesión). */
  readonly cantidad = this.total.asReadonly();

  constructor() {
    effect(() => {
      if (this.auth.logueado()) {
        untracked(() => this.actualizar());
      } else {
        this.total.set(null);
      }
    });

    this.tiempoReal.alarmas$.subscribe((alarma) => {
      this.actualizar();
      if (alarma.estado === 'PENDIENTE') {
        this.avisar(textoAvisoAlarma(alarma));
      }
    });
    // Después de un corte se pudieron perder avisos: se vuelve a contar
    this.tiempoReal.reconectado$.subscribe(() => this.actualizar());
  }

  actualizar(): void {
    this.alarmasService.contarPendientes().subscribe({
      next: (cantidad) => this.total.set(cantidad),
      // Si falla, el contador queda como estaba (el próximo aviso o la reconexión lo vuelven a pedir)
      error: () => undefined,
    });
  }

  private avisar(texto: string): void {
    this.avisoSonoro.avisar('GasLogix · Alarma de temperatura', texto);
    this.snackBar
      .open(texto, 'Ver', { duration: DURACION_AVISO_MS, panelClass: 'snack-alarma' })
      .onAction()
      .subscribe(() => this.router.navigate(['/alarmas'], { queryParams: { estado: 'PENDIENTE' } }));
  }
}
