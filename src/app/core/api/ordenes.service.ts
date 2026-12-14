import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SIN_NOTIFICAR_ERROR } from '../http/http-context';
import {
  CantidadPorEstado,
  Conciliacion,
  FiltroOrdenes,
  LecturaCarga,
  OrdenDetalle,
  OrdenListado,
  Pagina,
} from './ordenes.models';

/** Consultas de órdenes. El token lo agrega el authInterceptor. */
@Injectable({ providedIn: 'root' })
export class OrdenesService {
  private readonly http = inject(HttpClient);

  /** Monitor: página de órdenes. Filtro, orden y paginado los resuelve el backend. */
  listar(filtro: FiltroOrdenes): Observable<Pagina<OrdenListado>> {
    let params = new HttpParams().set('page', filtro.page).set('size', filtro.size);
    if (filtro.estado) {
      params = params.set('estado', filtro.estado);
    }
    if (filtro.numeroOrden) {
      params = params.set('numeroOrden', filtro.numeroOrden);
    }
    if (filtro.desde) {
      params = params.set('desde', filtro.desde);
    }
    if (filtro.hasta) {
      params = params.set('hasta', filtro.hasta);
    }
    if (filtro.sort) {
      params = params.set('sort', filtro.sort);
    }
    return this.http.get<Pagina<OrdenListado>>(`${environment.apiUrl}/ordenes`, { params });
  }

  /** Inicio: cantidad de órdenes en cada estado (siempre los cuatro, con 0 si no hay). */
  resumen(): Observable<CantidadPorEstado[]> {
    return this.http.get<CantidadPorEstado[]>(`${environment.apiUrl}/ordenes/resumen`);
  }

  /**
   * Detalle de una orden. Sin aviso global de error: la pantalla muestra el suyo (por ejemplo, "la orden no
   * existe" con un 404).
   */
  obtener(numeroOrden: number): Observable<OrdenDetalle> {
    const context = new HttpContext().set(SIN_NOTIFICAR_ERROR, true);
    return this.http.get<OrdenDetalle>(`${environment.apiUrl}/ordenes/${numeroOrden}`, { context });
  }

  /** Lecturas guardadas de la orden, de la más vieja a la más nueva (para los gráficos). */
  lecturas(numeroOrden: number): Observable<LecturaCarga[]> {
    return this.http.get<LecturaCarga[]>(`${environment.apiUrl}/ordenes/${numeroOrden}/detalles`);
  }

  /**
   * Conciliación de una orden finalizada (en otro estado el back responde 409). Sin aviso global de error:
   * la tarjeta muestra el suyo.
   */
  conciliacion(numeroOrden: number): Observable<Conciliacion> {
    const context = new HttpContext().set(SIN_NOTIFICAR_ERROR, true);
    return this.http.get<Conciliacion>(
      `${environment.apiUrl}/ordenes/${numeroOrden}/conciliacion`,
      { context },
    );
  }
}
