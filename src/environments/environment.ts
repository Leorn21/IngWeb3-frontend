/**
 * Configuración de la app. Las URLs son relativas: en desarrollo las resuelve el nginx del compose
 * (o el proxy de `ng serve`) y en la VM el nginx de producción, así que no dependen del host.
 */
export const environment = {
  production: true,
  apiUrl: '/api/v1',
  wsUrl: '/api/v1/ws',
};
