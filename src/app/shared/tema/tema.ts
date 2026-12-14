/**
 * Color resuelto de un design token (por ejemplo, '--gl-grafico-masa' → 'rgb(59, 130, 246)'), según el tema
 * actual. Lo usan los gráficos: Chart.js dibuja en un canvas y no entiende variables de CSS ni light-dark() (así
 * define Material sus colores), así que se le pasa el color ya calculado por el navegador.
 */
export function colorDelTema(token: string): string {
  const prueba = document.createElement('span');
  prueba.style.color = `var(${token})`;
  document.body.appendChild(prueba);
  const color = getComputedStyle(prueba).color;
  prueba.remove();
  return color;
}
