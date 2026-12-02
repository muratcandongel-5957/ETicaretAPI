import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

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
  // JWT yalnızca bu sekmenin belleğinde tutulur; yeniden yüklemede tekrar giriş gerekir.
  private accessToken: string | null = null;
  private expiresAt = 0;
  token(): string | null {
    if (this.accessToken && Date.now() >= this.expiresAt) this.clear();
    return this.accessToken;
  }
  isAuthenticated(): boolean { return !!this.token(); }
  isAdmin(): boolean { return this.isAuthenticated() && !!this.user()?.roles.includes('Admin'); }
  login(input: { email: string; password: string }) {
    return this.http.post<AuthResult>('/api/auth/login', input).pipe(tap(result => this.accept(result)));
  }
  register(input: { fullName: string; email: string; password: string }) {
    return this.http.post<AuthResult>('/api/auth/register', input).pipe(tap(result => this.accept(result)));
  }
  providers() { return this.http.get<string[]>('/api/auth/providers'); }
  external(provider: string, returnUrl: string): void {
    sessionStorage.setItem('auth.returnUrl', safeReturnUrl(returnUrl));
    window.location.assign('/api/auth/external/' + encodeURIComponent(provider));
  }
  completeExternal(token: string) {
    // Son kullanma zamanı yalnızca UI için okunur; yetki sunucuda doğrulanır.
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    this.accessToken = token;
    this.expiresAt = payload.exp * 1000;
    return this.http.get<AuthUser>('/api/auth/me').pipe(tap(user => this.user.set(user)));
  }
  logout(): void { this.clear(); void this.router.navigateByUrl('/'); }
  clear(): void { this.accessToken = null; this.expiresAt = 0; this.user.set(null); }
  private accept(result: AuthResult): void {
    this.accessToken = result.accessToken; this.expiresAt = Date.parse(result.expiresAt); this.user.set(result.user);
  }
}
