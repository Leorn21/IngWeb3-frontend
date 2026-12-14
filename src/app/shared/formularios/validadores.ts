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

/**
 * Validación cruzada de un grupo: al menos uno de los dos campos tiene que tener texto (por ejemplo, el camión
 * necesita código externo o patente). Error en el grupo: { alMenosUno: [campoA, campoB] }.
 */
export function alMenosUno(campoA: string, campoB: string): ValidatorFn {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const conTexto = (campo: string) => String(grupo.get(campo)?.value ?? '').trim() !== '';
    return conTexto(campoA) || conTexto(campoB) ? null : { alMenosUno: [campoA, campoB] };
  };
}
