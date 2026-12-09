/** Date → "2026-12-10" (día local, sin hora ni zona), el formato que el back recibe en los filtros. */
export function aDiaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** "2026-12-10" → Date a las 00:00 locales; null si no viene o no tiene ese formato. */
export function deDiaIso(valor: string | null | undefined): Date | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor ?? '');
  return partes ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])) : null;
}
