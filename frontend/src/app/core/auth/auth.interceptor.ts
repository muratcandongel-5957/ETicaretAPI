import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { isLocalApi, SKIP_AUTH_REFRESH } from '../http/http-policies';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!isLocalApi(request.url) || request.context.get(SKIP_AUTH_REFRESH)) return next(request);
  const send = (token: string | null) => next(token
    ? request.clone({ setHeaders: { Authorization: 'Bearer ' + token } }) : request);
  const token = auth.token();
  return send(token).pipe(catchError(error => {
    if (!(error instanceof HttpErrorResponse) || error.status !== 401) return throwError(() => error);
    // Eşzamanlı 401 cevapları aynı refresh isteğini paylaşır.
    return auth.refresh().pipe(
      catchError(refreshError => {
        if (refreshError.status === 401 || refreshError.status === 403) {
          auth.clear();
          if (!/^\/(login|register)/.test(router.url))
            void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
          return throwError(() => error);
        }
        return throwError(() => refreshError);
      }),
      switchMap(() => send(auth.token()).pipe(catchError(retryError => {
        if (retryError.status === 401) {
          auth.clear();
          void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        }
        return throwError(() => retryError);
      }))),
    );
  }));
};
