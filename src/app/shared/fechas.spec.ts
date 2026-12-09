import { aDiaIso, deDiaIso } from './fechas';

describe('fechas de los filtros', () => {
  it('convierte un día a yyyy-MM-dd con la fecha local', () => {
    expect(aDiaIso(new Date(2026, 11, 5, 23, 30))).toBe('2026-12-05');
  });

  it('lee yyyy-MM-dd como las 00:00 locales de ese día', () => {
    expect(deDiaIso('2026-12-05')).toEqual(new Date(2026, 11, 5));
  });

  it('devuelve null si no viene o tiene otro formato', () => {
    expect(deDiaIso(null)).toBeNull();
    expect(deDiaIso('05/12/2026')).toBeNull();
  });
});
