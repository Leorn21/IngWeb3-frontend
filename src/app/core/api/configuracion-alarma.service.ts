import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SIN_NOTIFICAR_ERROR } from '../http/http-context';
import { ConfiguracionAlarma, ConfiguracionAlarmaPedido } from './configuracion-alarma.models';

/**
 * Umbral y destinatarios de la alarma de temperatura. Sin aviso global de error: la pantalla muestra los suyos
 * (el de carga y, al guardar, cada error del back debajo de su campo).
 */
@Injectable({ providedIn: 'root' })
export class ConfiguracionAlarmaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/configuracion/alarma`;
  private readonly sinAviso = () => new HttpContext().set(SIN_NOTIFICAR_ERROR, true);

  obtener(): Observable<ConfiguracionAlarma> {
    return this.http.get<ConfiguracionAlarma>(this.url, { context: this.sinAviso() });
  }

  /** Solo ADMIN. */
  guardar(pedido: ConfiguracionAlarmaPedido): Observable<ConfiguracionAlarma> {
    return this.http.put<ConfiguracionAlarma>(this.url, pedido, { context: this.sinAviso() });
  }
}
