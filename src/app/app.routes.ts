import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'ordenes' },
  {
    path: 'ordenes',
    title: 'Órdenes · GasLogix',
    loadComponent: () => import('./features/inicio/inicio').then((m) => m.Inicio),
  },
  { path: '**', redirectTo: 'ordenes' },
];
