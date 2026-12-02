import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  // Token üçüncü taraf URL'lere gönderilmez.
  const url = new URL(request.url, window.location.origin);
  const api = url.origin === window.location.origin && url.pathname.startsWith('/api/');
  const token = api ? auth.token() : null;
  return next(token ? request.clone({ setHeaders: { Authorization: 'Bearer ' + token } }) : request).pipe(
    catchError(error => {
      if (api && token && error.status === 401) {
        auth.clear();
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};
