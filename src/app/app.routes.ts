import { Routes } from '@angular/router';
import { authGuard, invitadoGuard } from './core/auth/auth.guards';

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
      { path: '', pathMatch: 'full', redirectTo: 'ordenes' },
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
    ],
  },
  { path: '**', redirectTo: '' },
];
