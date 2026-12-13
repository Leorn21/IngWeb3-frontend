import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { adminGuard, authGuard, invitadoGuard } from './auth.guards';
import { ROL_ADMIN } from './auth.models';
import { AuthService } from './auth.service';

describe('Guards de autenticación', () => {
  const auth = { logueado: vi.fn(), tieneRol: vi.fn() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  });

  const correr = (guard: typeof authGuard, url = '/ordenes') =>
    TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );

  it('authGuard deja pasar a un operador logueado', () => {
    auth.logueado.mockReturnValue(true);
    auth.tieneRol.mockReturnValue(true);
    expect(correr(authGuard)).toBe(true);
  });

  it('authGuard manda al login sin sesión, recordando a dónde volver', () => {
    auth.logueado.mockReturnValue(false);
    const resultado = correr(authGuard, '/ordenes/15') as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/login?volver=%2Fordenes%2F15');
  });

  it('invitadoGuard saca del login a quien ya tiene sesión', () => {
    auth.logueado.mockReturnValue(true);
    const resultado = correr(invitadoGuard) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/inicio');
  });

  it('adminGuard deja pasar al administrador', () => {
    auth.tieneRol.mockImplementation((rol: string) => rol === ROL_ADMIN);
    expect(correr(adminGuard, '/dev')).toBe(true);
  });

  it('adminGuard manda al inicio a un operador', () => {
    auth.tieneRol.mockReturnValue(false);
    const resultado = correr(adminGuard, '/dev') as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/inicio');
  });
});
