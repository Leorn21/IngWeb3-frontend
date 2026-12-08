import { HttpContextToken } from '@angular/common/http';

/**
 * Marca un request para que el interceptor de errores no muestre el aviso global: la pantalla que lo
 * hace muestra el error a su manera (por ejemplo, el login en el formulario o el detalle con un 404).
 */
export const SIN_NOTIFICAR_ERROR = new HttpContextToken<boolean>(() => false);
