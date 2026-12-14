import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeEsAr from '@angular/common/locales/es-AR';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/http/auth.interceptor';
import { simulacionInterceptor } from './core/dev/simulacion.interceptor';
import { errorInterceptor } from './core/http/error.interceptor';

// Números y fechas en formato argentino (10.000,5) en los pipes number y date
registerLocaleData(localeEsAr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-AR' },
    provideRouter(routes, withComponentInputBinding()),
    // Orden: authInterceptor agrega el token y maneja el 401; errorInterceptor avisa el resto;
    // simulacionInterceptor (página Dev) va último para que sus errores pasen por los otros dos
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, simulacionInterceptor])),
  ],
};
