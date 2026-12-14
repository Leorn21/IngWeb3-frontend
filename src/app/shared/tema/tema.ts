/**
 * Valor de un design token de styles.scss (por ejemplo, '--gl-grafico-masa' → '#3b82f6'). Lo usan los gráficos:
 * Chart.js dibuja en un canvas y no entiende variables de CSS, así que hay que pasarle el color ya resuelto.
 */
export function colorDelTema(token: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
}
