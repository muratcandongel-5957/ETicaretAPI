import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { AccessService } from './access.service';
export const authGuard: CanActivateFn = (_, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  return auth.restoreSession().pipe(map(ok => ok || router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })));
};
export const adminGuard: CanActivateFn = (_, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const target = () => !auth.isAuthenticated()
    ? router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })
    : auth.isAdmin() || router.createUrlTree(['/forbidden']);
  return auth.isAuthenticated() ? target() : auth.restoreSession().pipe(map(() => target()));
};

export const staffGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const access = inject(AccessService);
  const router = inject(Router);
  const permissions = route.data['permissions'] as string[] | undefined;
  const authorized = () => (permissions ? permissions.some(key => access.can(key)) : access.canEnter())
    || router.createUrlTree(['/forbidden']);

  if (auth.isAdmin()) return true;
  return auth.restoreSession().pipe(switchMap(ok => {
    if (!ok) return of(router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }));
    return access.refresh().pipe(map(() => authorized()));
  }));
};
