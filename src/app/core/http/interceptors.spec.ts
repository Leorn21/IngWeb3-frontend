import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { authInterceptor } from './auth.interceptor';
import { errorInterceptor } from './error.interceptor';
import { SIN_NOTIFICAR_ERROR } from './http-context';
import { Notificador } from './notificador.service';

describe('Interceptores HTTP', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  const auth = { token: 'abc' as string | null, logout: vi.fn() };
  const notificador = { error: vi.fn(), exito: vi.fn() };

  beforeEach(() => {
    auth.token = 'abc';
    auth.logout.mockReset();
    notificador.error.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: Notificador, useValue: notificador },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('agrega el token a los requests de la API pero no al login', () => {
    http.get('/api/v1/ordenes').subscribe();
    http.post('/api/v1/login', {}).subscribe();

    expect(backend.expectOne('/api/v1/ordenes').request.headers.get('Authorization')).toBe(
      'Bearer abc',
    );
    expect(backend.expectOne('/api/v1/login').request.headers.has('Authorization')).toBe(false);
  });

  it('ante un 401 cierra la sesión sin mostrar aviso', () => {
    http.get('/api/v1/ordenes').subscribe({ error: () => undefined });
    backend
      .expectOne('/api/v1/ordenes')
      .flush(
        { message: 'El token es inválido', code: 401 },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(auth.logout).toHaveBeenCalledWith('expirada');
    expect(notificador.error).not.toHaveBeenCalled();
  });

  it('muestra el mensaje del backend en los demás errores', () => {
    http.get('/api/v1/ordenes/9').subscribe({ error: () => undefined });
    backend
      .expectOne('/api/v1/ordenes/9')
      .flush(
        { message: 'No existe la orden 9', code: 404 },
        { status: 404, statusText: 'Not Found' },
      );

    expect(notificador.error).toHaveBeenCalledWith('No existe la orden 9');
  });

  it('no avisa si el request pidió SIN_NOTIFICAR_ERROR', () => {
    const context = new HttpContext().set(SIN_NOTIFICAR_ERROR, true);
    http.get('/api/v1/ordenes/9', { context }).subscribe({ error: () => undefined });
    backend.expectOne('/api/v1/ordenes/9').flush(null, { status: 409, statusText: 'Conflict' });

    expect(notificador.error).not.toHaveBeenCalled();
  });
});
