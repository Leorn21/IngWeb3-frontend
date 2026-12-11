import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY } from 'rxjs';
import { App } from './app';
import { TiempoRealService } from './core/websocket/tiempo-real.service';

// Reemplazo del WebSocket: en los tests no se abre ninguna conexión
const tiempoRealDePrueba = { conectado: () => false, ordenes$: EMPTY, reconectado$: EMPTY };

describe('App', () => {
  beforeEach(() => localStorage.clear());

  async function renderizar(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        { provide: TiempoRealService, useValue: tiempoRealDePrueba },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('sin sesión no muestra el header', async () => {
    expect((await renderizar()).querySelector('app-header')).toBeNull();
  });

  it('con sesión muestra el header con el usuario y su rol', async () => {
    localStorage.setItem(
      'gaslogix.sesion',
      JSON.stringify({
        token: 't',
        username: 'operador',
        roles: ['ROLE_OPERADOR'],
        expiraEn: Date.now() + 60_000,
      }),
    );
    const header = (await renderizar()).querySelector('app-header');
    expect(header?.textContent).toContain('GasLogix');
    expect(header?.textContent).toContain('operador');
    expect(header?.textContent).toContain('Operador');
    expect(header?.textContent).toContain('Sin conexión');
  });
});
