import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, finalize, Observable, of, shareReplay, tap, map } from 'rxjs';
import { SKIP_AUTH_REFRESH, SKIP_GLOBAL_ERROR } from '../http/http-policies';

export interface AuthUser { id: string; email: string; fullName: string; roles: string[]; }
interface AuthResult { accessToken: string; user: AuthUser; expiresAt: string; }
export function safeReturnUrl(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') &&
    !/[\u0000-\u001f]/.test(value) && !/^\/(login|register|auth)(\/|\?|$)/.test(value) ? value : '/';
}
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly user = signal<AuthUser | null>(null);
  readonly restoring = signal(false);
  private accessToken: string | null = null;
  private expiresAt = 0;
  private refreshRequest?: Observable<AuthResult>;
  private checkedSession = false;
  private generation = 0;
  private context(): HttpContext {
    return new HttpContext().set(SKIP_AUTH_REFRESH, true).set(SKIP_GLOBAL_ERROR, true);
  }
  token(): string | null { return this.accessToken && Date.now() < this.expiresAt ? this.accessToken : null; }
  isAuthenticated(): boolean { return !!this.token(); }
  isAdmin(): boolean { return this.isAuthenticated() && !!this.user()?.roles.includes('Admin'); }
  login(input: { email: string; password: string }) {
    return this.http.post<AuthResult>('/api/auth/login', input, { context: this.context() })
      .pipe(tap(result => this.accept(result)));
  }
  register(input: { fullName: string; email: string; password: string }) {
    return this.http.post<AuthResult>('/api/auth/register', input, { context: this.context() })
      .pipe(tap(result => this.accept(result)));
  }
  refresh(): Observable<AuthResult> {
    if (!this.refreshRequest) {
      const generation = this.generation;
      this.refreshRequest = this.http.post<AuthResult>('/api/auth/refresh', {}, {
        context: this.context(), withCredentials: true,
      }).pipe(
        tap(result => { if (generation === this.generation) this.accept(result); }),
        finalize(() => this.refreshRequest = undefined),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    }
    return this.refreshRequest;
  }
  restoreSession(): Observable<boolean> {
    if (this.isAuthenticated()) return of(true);
    if (this.checkedSession && !this.user()) return of(false);
    this.restoring.set(true);
    return this.refresh().pipe(
      map(() => { this.checkedSession = true; return true; }),
      catchError(error => { this.clear(); this.checkedSession = error.status === 401 || error.status === 403; return of(false); }),
      finalize(() => this.restoring.set(false)),
    );
  }
  providers() { return this.http.get<string[]>('/api/auth/providers', { context: this.context() }); }
  external(provider: string, returnUrl: string): void {
    sessionStorage.setItem('auth.returnUrl', safeReturnUrl(returnUrl));
    window.location.assign('/api/auth/external/' + encodeURIComponent(provider));
  }
  completeExternal(token: string) {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    this.accessToken = token; this.expiresAt = payload.exp * 1000;
    return this.http.get<AuthUser>('/api/auth/me').pipe(tap(user => { this.user.set(user); this.checkedSession = true; }));
  }
  logout(): void {
    this.clear(); this.checkedSession = true;
    this.http.post('/api/auth/logout', {}, { context: this.context(), withCredentials: true })
      .subscribe({ next: () => void this.router.navigateByUrl('/'),
        error: () => void this.router.navigateByUrl('/login?logoutError=true') });
  }
  clear(): void {
    this.generation++; this.accessToken = null; this.expiresAt = 0; this.user.set(null);
  }
  private accept(result: AuthResult): void {
    this.accessToken = result.accessToken; this.expiresAt = Date.parse(result.expiresAt);
    this.user.set(result.user); this.checkedSession = true;
  }
}
