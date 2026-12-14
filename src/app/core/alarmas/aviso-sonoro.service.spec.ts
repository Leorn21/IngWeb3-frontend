import { TestBed } from '@angular/core/testing';
import { AvisoSonoroService } from './aviso-sonoro.service';

describe('AvisoSonoroService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('arranca con el sonido activado', () => {
    expect(TestBed.inject(AvisoSonoroService).sonidoActivo()).toBe(true);
  });

  it('recuerda el silencio en el navegador', () => {
    TestBed.inject(AvisoSonoroService).alternarSonido();
    expect(localStorage.getItem('gaslogix.sonido-alarmas')).toBe('no');

    TestBed.resetTestingModule();
    expect(TestBed.inject(AvisoSonoroService).sonidoActivo()).toBe(false);
  });

  it('silenciado no hace sonar nada', () => {
    localStorage.setItem('gaslogix.sonido-alarmas', 'no');
    const contexto = vi.fn();
    vi.stubGlobal('AudioContext', contexto);

    TestBed.inject(AvisoSonoroService).avisar('Alarma', 'Orden 1001');

    expect(contexto).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
