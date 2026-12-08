import { HttpClient, HttpContext } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SIN_NOTIFICAR_ERROR } from '../http/http-context';
import { LoginRequest, LoginResponse, ROLES_FRONT, Sesion, nombreRol } from './auth.models';
import { vencimientoDelToken } from './jwt';

const CLAVE_SESION = 'gaslogix.sesion';

/** Motivo por el que se cerró la sesión; el login lo usa para mostrar un aviso. */
export type MotivoCierre = 'expirada' | 'manual';

export class SinAccesoAlFrontError extends Error {
  constructor() {
    super('Este usuario no tiene acceso al sistema web');
  }
}

/**
 * Login, sesión y roles. La sesión (token + usuario + roles) se guarda en localStorage para sobrevivir
 * a un refresco, y se cierra sola cuando vence el token (8 h) o cuando la API responde 401.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly sesionActual = signal<Sesion | null>(null);
  private temporizadorVencimiento?: ReturnType<typeof setTimeout>;

  readonly sesion = this.sesionActual.asReadonly();
  readonly logueado = computed(() => this.sesionActual() !== null);
  readonly username = computed(() => this.sesionActual()?.username ?? '');
  /** Nombre legible del rol principal (Administrador u Operador). */
  readonly rol = computed(() => {
    const roles = this.sesionActual()?.roles ?? [];
    const rol = ROLES_FRONT.find((r) => roles.includes(r)) ?? roles[0];
    return rol ? nombreRol(rol) : '';
  });

  constructor() {
    this.restaurarSesion();
  }

  get token(): string | null {
    return this.sesionActual()?.token ?? null;
  }

  tieneRol(...roles: string[]): boolean {
    const propios = this.sesionActual()?.roles ?? [];
    return roles.some((r) => propios.includes(r));
  }

  login(credenciales: LoginRequest): Observable<Sesion> {
    // El login muestra su propio error en el formulario, no en un aviso global
    const context = new HttpContext().set(SIN_NOTIFICAR_ERROR, true);
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/login`, credenciales, { context })
      .pipe(
        map((resp) => {
          if (!resp.roles.some((r) => ROLES_FRONT.includes(r))) {
            throw new SinAccesoAlFrontError();
          }
          const sesion: Sesion = {
            token: resp.token,
            username: resp.username,
            roles: resp.roles,
            expiraEn: vencimientoDelToken(resp.token) ?? Date.now() + 8 * 60 * 60 * 1000,
          };
          this.iniciarSesion(sesion);
          return sesion;
        }),
      );
  }

  logout(motivo: MotivoCierre = 'manual'): void {
    clearTimeout(this.temporizadorVencimiento);
    this.sesionActual.set(null);
    localStorage.removeItem(CLAVE_SESION);
    const queryParams = motivo === 'expirada' ? { motivo } : {};
    this.router.navigate(['/login'], { queryParams });
  }

  private iniciarSesion(sesion: Sesion): void {
    this.sesionActual.set(sesion);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    this.programarVencimiento(sesion.expiraEn);
  }

  private restaurarSesion(): void {
    const guardada = localStorage.getItem(CLAVE_SESION);
    if (!guardada) {
      return;
    }
    try {
      const sesion = JSON.parse(guardada) as Sesion;
      const valida =
        sesion.expiraEn > Date.now() && sesion.roles?.some((r) => ROLES_FRONT.includes(r));
      if (valida) {
        this.sesionActual.set(sesion);
        this.programarVencimiento(sesion.expiraEn);
        return;
      }
    } catch {
      // Sesión corrupta: se descarta
    }
    localStorage.removeItem(CLAVE_SESION);
  }

  private programarVencimiento(expiraEn: number): void {
    clearTimeout(this.temporizadorVencimiento);
    // setTimeout admite hasta ~24,8 días; el token dura 8 h
    this.temporizadorVencimiento = setTimeout(
      () => this.logout('expirada'),
      Math.max(expiraEn - Date.now(), 0),
    );
  }
}
