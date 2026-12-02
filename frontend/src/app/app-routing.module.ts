import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { staffGuard } from './core/auth/auth.guard';

const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/auth-page.component').then(m => m.AuthPageComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/auth-page.component').then(m => m.AuthPageComponent) },
  { path: 'forgot-password', loadComponent: () => import('./features/auth/password-reset.component').then(m => m.PasswordResetComponent) },
  { path: 'reset-password', loadComponent: () => import('./features/auth/password-reset.component').then(m => m.PasswordResetComponent) },
  { path: 'auth/callback', loadComponent: () => import('./features/auth/auth-callback.component').then(m => m.AuthCallbackComponent) },
  { path: 'forbidden', loadComponent: () => import('./features/auth/forbidden.component').then(m => m.ForbiddenComponent) },
  {
    path: 'admin',
    canActivate: [staffGuard],
    canActivateChild: [staffGuard],
    loadChildren: () => import('./features/admin/admin.module').then((module) => module.AdminModule),
  },
  {
    path: '',
    loadChildren: () => import('./features/ui/ui.module').then((module) => module.UiModule),
  },
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
