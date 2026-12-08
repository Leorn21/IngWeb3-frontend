import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService, SinAccesoAlFrontError } from './auth.service';

/** JWT de prueba (sin firma válida) con el `exp` indicado en segundos. */
export function tokenDePrueba(expSegundos: number): string {
  const payload = btoa(
    JSON.stringify({ sub: 'operador', roles: ['ROLE_OPERADOR'], exp: expSegundos }),
  );
  return `cabecera.${payload}.firma`;
}

describe('AuthService', () => {
  let http: HttpTestingController;
  let router: Router;

  function crear(): AuthService {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    return TestBed.inject(AuthService);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => http.verify());

  it('guarda la sesión con el vencimiento del token al loguearse', () => {
    const auth = crear();
    const exp = Math.floor(Date.now() / 1000) + 3600;
    auth.login({ username: 'operador', password: 'x' }).subscribe();

    http
      .expectOne('/api/v1/login')
      .flush({ token: tokenDePrueba(exp), username: 'operador', roles: ['ROLE_OPERADOR'] });

    expect(auth.logueado()).toBe(true);
    expect(auth.username()).toBe('operador');
    expect(auth.rol()).toBe('Operador');
    expect(auth.sesion()?.expiraEn).toBe(exp * 1000);
    expect(JSON.parse(localStorage.getItem('gaslogix.sesion')!).username).toBe('operador');
  });

  it('rechaza al usuario de integración sin guardar sesión', () => {
    const auth = crear();
    let error: unknown;
    auth
      .login({ username: 'caudalimetro', password: 'x' })
      .subscribe({ error: (e) => (error = e) });

    http.expectOne('/api/v1/login').flush({
      token: tokenDePrueba(Math.floor(Date.now() / 1000) + 3600),
      username: 'caudalimetro',
      roles: ['ROLE_INTEGRATION'],
    });

    expect(error).toBeInstanceOf(SinAccesoAlFrontError);
    expect(auth.logueado()).toBe(false);
    expect(localStorage.getItem('gaslogix.sesion')).toBeNull();
  });

  it('restaura una sesión vigente y descarta una vencida', () => {
    const vigente = {
      token: 't',
      username: 'admin',
      roles: ['ROLE_ADMIN'],
      expiraEn: Date.now() + 60_000,
    };
    localStorage.setItem('gaslogix.sesion', JSON.stringify(vigente));
    expect(crear().rol()).toBe('Administrador');

    TestBed.resetTestingModule();
    localStorage.setItem(
      'gaslogix.sesion',
      JSON.stringify({ ...vigente, expiraEn: Date.now() - 1 }),
    );
    expect(crear().logueado()).toBe(false);
    expect(localStorage.getItem('gaslogix.sesion')).toBeNull();
  });

  it('cierra la sesión y vuelve al login avisando que venció', () => {
    localStorage.setItem(
      'gaslogix.sesion',
      JSON.stringify({
        token: 't',
        username: 'admin',
        roles: ['ROLE_ADMIN'],
        expiraEn: Date.now() + 60_000,
      }),
    );
    const auth = crear();
    auth.logout('expirada');
    expect(auth.logueado()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { motivo: 'expirada' },
    });
  });
});
