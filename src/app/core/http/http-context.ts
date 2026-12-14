import { HttpContextToken } from '@angular/common/http';

/**
 * Marca un request para que el interceptor de errores no muestre el aviso global: la pantalla que lo
 * hace muestra el error a su manera (por ejemplo, el login en el formulario o el detalle con un 404).
 */
export const SIN_NOTIFICAR_ERROR = new HttpContextToken<boolean>(() => false);

/**
 * Marca un request cuyo 401 no habla de la sesión: validar la contraseña de activación responde 401 si es
 * incorrecta. Así el authInterceptor no cierra la sesión por ese error.
 */
export const EL_401_NO_ES_DE_SESION = new HttpContextToken<boolean>(() => false);
