import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../auth/auth.service';
import { simulacionInterceptor } from './simulacion.interceptor';
import { SimulacionService } from './simulacion.service';

describe('Simulación de la página Dev', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let simulacion: SimulacionService;
  const auth = { tieneRol: vi.fn() };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    auth.tieneRol.mockReturnValue(true);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([simulacionInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    simulacion = TestBed.inject(SimulacionService);
  });

  afterEach(() => {
    backend.verify();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('sin simulación el pedido sale enseguida', () => {
    http.get('/api/v1/ordenes').subscribe();
    backend.expectOne('/api/v1/ordenes').flush({});
  });

  it('con demora el pedido sale recién después del tiempo elegido', () => {
    simulacion.cambiarDemora(2000);
    http.get('/api/v1/ordenes').subscribe();

    vi.advanceTimersByTime(1999);
    backend.expectNone('/api/v1/ordenes');
    vi.advanceTimersByTime(1);
    backend.expectOne('/api/v1/ordenes').flush({});
  });

  it('con error responde 500 sin llegar al backend', () => {
    simulacion.cambiarError(true);
    let estado = 0;
    http.get('/api/v1/ordenes').subscribe({ error: (e: HttpErrorResponse) => (estado = e.status) });

    vi.advanceTimersByTime(0);
    backend.expectNone('/api/v1/ordenes');
    expect(estado).toBe(500);
  });

  it('no afecta al login ni a un usuario que no es administrador', () => {
    simulacion.cambiarError(true);
    http.post('/api/v1/login', {}).subscribe();
    backend.expectOne('/api/v1/login').flush({});

    auth.tieneRol.mockReturnValue(false);
    http.get('/api/v1/ordenes').subscribe();
    backend.expectOne('/api/v1/ordenes').flush({});
  });

  it('se guarda en el navegador y se borra al desactivar', () => {
    simulacion.cambiarDemora(3000);
    expect(JSON.parse(localStorage.getItem('gaslogix.simulacion') ?? '{}')).toEqual({
      demoraMs: 3000,
      error: false,
    });

    simulacion.desactivar();
    expect(localStorage.getItem('gaslogix.simulacion')).toBeNull();
    expect(simulacion.activa()).toBe(false);
  });
});
