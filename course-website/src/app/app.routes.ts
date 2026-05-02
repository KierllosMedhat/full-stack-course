import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then(m => m.Home) },
  { path: 'curriculum', loadComponent: () => import('./pages/curriculum/curriculum').then(m => m.Curriculum) },
  { path: 'lectures/:id', loadComponent: () => import('./pages/lecture/lecture').then(m => m.Lecture) },
  { path: '**', redirectTo: '' },
];
