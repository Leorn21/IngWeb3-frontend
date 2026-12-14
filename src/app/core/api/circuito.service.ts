import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EL_401_NO_ES_DE_SESION, SIN_NOTIFICAR_ERROR } from '../http/http-context';
import {
  CierreRespuesta,
  Lectura,
  LecturaRespuesta,
  OrdenSap,
  PesajeInicialRespuesta,
} from './circuito.models';
import { Conciliacion } from './ordenes.models';

/**
 * Los endpoints que usan los sistemas externos (SAP, balanza y sistema de carga), para el simulador del admin.
 * Sin aviso global de error: cada paso muestra el suyo.
 */
@Injectable({ providedIn: 'root' })
export class CircuitoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ordenes`;
  private readonly sinAviso = () => new HttpContext().set(SIN_NOTIFICAR_ERROR, true);

  /** Punto 1 (SAP): crea la orden en estado 1. El back responde 201 sin cuerpo. */
  recibirOrden(orden: OrdenSap): Observable<void> {
    return this.http
      .post(this.url, orden, { context: this.sinAviso(), observe: 'response' })
      .pipe(map(() => undefined));
  }

  /** Punto 2 (balanza): registra la tara y devuelve la contraseña de activación. */
  pesajeInicial(numeroOrden: number, tara: number): Observable<PesajeInicialRespuesta> {
    return this.http.post<PesajeInicialRespuesta>(
      `${this.url}/${numeroOrden}/pesaje-inicial`,
      { tara },
      { context: this.sinAviso() },
    );
  }

  /**
   * Punto 3.a (sistema de carga): con la contraseña correcta devuelve el preset (kg a cargar). Una contraseña
   * incorrecta es un 401 que no tiene que cerrar la sesión.
   */
  validarPassword(numeroOrden: number, password: number): Observable<number> {
    return this.http
      .post<{ preset: number }>(
        `${this.url}/${numeroOrden}/validar-password`,
        { password },
        { context: this.sinAviso().set(EL_401_NO_ES_DE_SESION, true) },
      )
      .pipe(map((r) => r.preset));
  }

  /** Punto 3.b (caudalímetro): una lectura de la carga. */
  enviarLectura(numeroOrden: number, lectura: Lectura): Observable<LecturaRespuesta> {
    return this.http.post<LecturaRespuesta>(`${this.url}/${numeroOrden}/datos-carga`, lectura, {
      context: this.sinAviso(),
    });
  }

  /** Punto 4: cierra la orden para la carga (estado 3). */
  cerrar(numeroOrden: number): Observable<CierreRespuesta> {
    return this.http.post<CierreRespuesta>(`${this.url}/${numeroOrden}/cierre`, null, {
      context: this.sinAviso(),
    });
  }

  /** Punto 5 (balanza): pesaje final; devuelve la conciliación (estado 4). */
  pesajeFinal(numeroOrden: number, pesajeFinal: number): Observable<Conciliacion> {
    return this.http.post<Conciliacion>(
      `${this.url}/${numeroOrden}/pesaje-final`,
      { pesajeFinal },
      { context: this.sinAviso() },
    );
  }
}
