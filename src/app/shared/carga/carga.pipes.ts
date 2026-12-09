import { Pipe, PipeTransform } from '@angular/core';
import {
  DatosCarga,
  etaSegundos,
  formatearDuracion,
  segundosTranscurridos,
} from './calculos-carga';

/** `{{ orden | eta }}`: tiempo estimado de llenado. Se recalcula solo cuando cambian los datos de la orden. */
@Pipe({ name: 'eta' })
export class EtaPipe implements PipeTransform {
  transform(orden: DatosCarga): string {
    return formatearDuracion(etaSegundos(orden));
  }
}

/** `{{ orden | transcurrido: ahora() }}`: tiempo desde el inicio de la carga. `ahora` viene del reloj. */
@Pipe({ name: 'transcurrido' })
export class TranscurridoPipe implements PipeTransform {
  transform(orden: DatosCarga, ahora: number): string {
    return formatearDuracion(segundosTranscurridos(orden, ahora));
  }
}
