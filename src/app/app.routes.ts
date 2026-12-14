import { Routes } from '@angular/router';
import { cambiosSinGuardarGuard } from './core/navegacion/cambios-sin-guardar.guard';
import { adminGuard, authGuard, invitadoGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Ingresar · GasLogix',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        title: 'Inicio · GasLogix',
        loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
      },
      {
        path: 'ordenes',
        title: 'Órdenes · GasLogix',
        loadComponent: () => import('./features/ordenes/monitor/monitor').then((m) => m.Monitor),
      },
      {
        path: 'ordenes/:numeroOrden',
        title: 'Detalle de orden · GasLogix',
        loadComponent: () => import('./features/ordenes/detalle/detalle').then((m) => m.Detalle),
      },
      {
        path: 'alarmas',
        title: 'Alarmas · GasLogix',
        loadComponent: () => import('./features/alarmas/alarmas').then((m) => m.Alarmas),
      },
      {
        path: 'configuracion',
        title: 'Configuración de la alarma · GasLogix',
        canDeactivate: [cambiosSinGuardarGuard],
        loadComponent: () =>
          import('./features/configuracion-alarma/configuracion-alarma').then(
            (m) => m.ConfiguracionAlarmaPagina,
          ),
      },
      {
        path: 'simulador',
        title: 'Simulador del recorrido · GasLogix',
        canActivate: [adminGuard],
        canDeactivate: [cambiosSinGuardarGuard],
        loadComponent: () => import('./features/simulador/simulador').then((m) => m.Simulador),
      },
      {
        path: 'dev',
        title: 'Dev · GasLogix',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/dev/dev').then((m) => m.Dev),
      },
      // Cualquier otra dirección: página 404 dentro de la app (sin sesión, el authGuard lleva al login)
      {
        path: '**',
        title: 'Página no encontrada · GasLogix',
        loadComponent: () =>
          import('./features/no-encontrada/no-encontrada').then((m) => m.NoEncontrada),
      },
    ],
  },
];
