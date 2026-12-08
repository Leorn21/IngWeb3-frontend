/** Body de POST /api/v1/login. */
export interface LoginRequest {
  username: string;
  password: string;
}

/** Respuesta de un login exitoso. */
export interface LoginResponse {
  token: string;
  username: string;
  roles: string[];
}

/** Sesión guardada en el navegador. `expiraEn` sale del claim `exp` del JWT (milisegundos). */
export interface Sesion {
  token: string;
  username: string;
  roles: string[];
  expiraEn: number;
}

export const ROL_ADMIN = 'ROLE_ADMIN';
export const ROL_OPERADOR = 'ROLE_OPERADOR';
export const ROL_INTEGRATION = 'ROLE_INTEGRATION';

/** Roles que pueden usar el front. INTEGRATION es el caudalímetro: solo consume la API. */
export const ROLES_FRONT = [ROL_ADMIN, ROL_OPERADOR];

const NOMBRES_ROL: Record<string, string> = {
  [ROL_ADMIN]: 'Administrador',
  [ROL_OPERADOR]: 'Operador',
  [ROL_INTEGRATION]: 'Integración',
};

export function nombreRol(rol: string): string {
  return NOMBRES_ROL[rol] ?? rol.replace(/^ROLE_/, '');
}
