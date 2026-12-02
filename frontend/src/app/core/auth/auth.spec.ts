import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService, safeReturnUrl } from './auth.service';
import { adminGuard, authGuard } from './auth.guard';
import { authInterceptor } from './auth.interceptor';
import { Observable } from 'rxjs';

describe('Authentication', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
  }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('rejects external and authentication return URLs', () => {
    for (const url of ['https://evil.example', '//evil.example', '/\\evil.example', '/login?returnUrl=/admin']) {
      expect(safeReturnUrl(url)).toBe('/');
    }
    expect(safeReturnUrl('/admin/products?page=2')).toBe('/admin/products?page=2');
  });
  it('redirects anonymous visitors with returnUrl and refuses standard users admin access', () => {
    const router = TestBed.inject(Router);
    const state = { url: '/admin/products' } as any;
    let denied: any;
    (TestBed.runInInjectionContext(() => adminGuard({} as any, state)) as Observable<any>).subscribe(value => denied = value);
    TestBed.inject(HttpTestingController).expectOne('/api/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(router.serializeUrl(denied as any)).toContain('returnUrl=%2Fadmin%2Fproducts');
    const auth = TestBed.inject(AuthService);
    auth.login({ email: 'user@example.com', password: 'pass' }).subscribe();
    TestBed.inject(HttpTestingController).expectOne('/api/auth/login').flush({
      accessToken: 'example-token', expiresAt: new Date(Date.now() + 60000).toISOString(),
      user: { id: '1', email: 'user@example.com', fullName: 'User', roles: [] },
    });
    const forbidden = TestBed.runInInjectionContext(() => adminGuard({} as any, state));
    expect(router.serializeUrl(forbidden as any)).toBe('/forbidden');
    expect(TestBed.runInInjectionContext(() => authGuard({} as any, state))).toBe(true);
  });
  it('clears authentication on logout', () => {
    const auth = TestBed.inject(AuthService);
    auth.login({ email: 'admin@example.com', password: 'pass' }).subscribe();
    TestBed.inject(HttpTestingController).expectOne('/api/auth/login').flush({
      accessToken: 'example-token', expiresAt: new Date(Date.now() + 60000).toISOString(),
      user: { id: '1', email: 'admin@example.com', fullName: 'Admin', roles: ['Admin'] },
    });
    expect(auth.isAdmin()).toBe(true);
    auth.clear();
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.user()).toBeNull();
  });
});
