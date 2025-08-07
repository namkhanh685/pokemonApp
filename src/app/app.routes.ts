import { Routes } from '@angular/router';
import { GuestGuard, AuthGuard } from './cores/guard/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: '/home' },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    title: 'Home - PokéWorld'
  },
  {
    path: 'pokemon',
    loadComponent: () => import('./pages/pokemon-list/pokemon-list.component').then(m => m.PokemonListComponent),
    title: 'Pokémon List - PokéWorld'
  },
  {
    path: 'auth',
    loadComponent: () => import('./pages/authentication/authentication.component').then(m => m.AuthenticationComponent),
    canActivate: [GuestGuard],
    
    title: 'Authentication - PokéWorld'
  },
  { path: '**', redirectTo: '/home' }
];
