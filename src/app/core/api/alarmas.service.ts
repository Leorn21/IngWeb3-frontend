import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SIN_NOTIFICAR_ERROR } from '../http/http-context';
import { Alarma, FiltroAlarmas } from './alarmas.models';
import { Pagina } from './ordenes.models';

/** Alarmas de temperatura (Final 07 del back). El token lo agrega el authInterceptor. */
@Injectable({ providedIn: 'root' })
export class AlarmasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/alarmas`;

  /** Página de alarmas. Filtro, orden y paginado los resuelve el backend. */
  listar(filtro: FiltroAlarmas): Observable<Pagina<Alarma>> {
    let params = new HttpParams().set('page', filtro.page).set('size', filtro.size);
    if (filtro.estado) {
      params = params.set('estado', filtro.estado);
    }
    if (filtro.numeroOrden) {
      params = params.set('numeroOrden', filtro.numeroOrden);
    }
    if (filtro.sort) {
      params = params.set('sort', filtro.sort);
    }
    return this.http.get<Pagina<Alarma>>(this.url, { params });
  }

  /**
   * Cuántas alarmas hay pendientes (contador del header): se pide una página de 1 y se usa el total. Sin aviso
   * global de error: si falla, el contador queda como estaba.
   */
  contarPendientes(): Observable<number> {
    const params = new HttpParams().set('estado', 'PENDIENTE').set('size', 1);
    const context = new HttpContext().set(SIN_NOTIFICAR_ERROR, true);
    return this.http
      .get<Pagina<Alarma>>(this.url, { params, context })
      .pipe(map((pagina) => pagina.page.totalElements));
  }

  /**
   * Acepta una alarma con una observación opcional (el back guarda el usuario logueado y la fecha). Sin aviso
   * global de error: el diálogo muestra el suyo (por ejemplo, un 409 si otro usuario ya la aceptó).
   */
  aceptar(id: number, observacion: string | null): Observable<Alarma> {
    const context = new HttpContext().set(SIN_NOTIFICAR_ERROR, true);
    return this.http.post<Alarma>(`${this.url}/${id}/aceptar`, { observacion }, { context });
  }
}
