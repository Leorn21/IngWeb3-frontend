import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Formato de mail: algo@algo.algo, sin espacios. Es la misma regla que usa el back; Validators.email de Angular
 * acepta "nombre@servidor" sin dominio, que el SMTP después rechaza.
 */
export const FORMATO_MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Número con hasta `cantidad` decimales. Error: { decimales: cantidad }. */
export function maximoDecimales(cantidad: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valor = control.value;
    if (valor === null || valor === '' || !Number.isFinite(Number(valor))) {
      return null;
    }
    const partes = String(valor).split('.');
    return partes.length > 1 && partes[1].length > cantidad ? { decimales: cantidad } : null;
  };
}
