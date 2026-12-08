/**
 * Lee el vencimiento (`exp`, en segundos) del payload de un JWT. No valida la firma: eso lo hace el
 * backend en cada request; acá solo sirve para saber cuándo cerrar la sesión.
 */
export function vencimientoDelToken(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = JSON.parse(json).exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}
