import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FiltroOrdenes, OrdenListado, Pagina } from './ordenes.models';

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
}
