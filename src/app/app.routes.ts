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
    ],
  },
  { path: '**', redirectTo: '' },
];
