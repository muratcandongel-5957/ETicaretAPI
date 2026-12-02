import { HttpClient, HttpContext } from '@angular/common/http';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { authInterceptor } from '../auth/auth.interceptor';
import { globalErrorInterceptor } from './global-error.interceptor';
import { ToastrNotificationService } from '../notifications/toastr-notification.service';
import { SKIP_GLOBAL_ERROR, wasHttpErrorHandled } from './http-policies';

describe('Global errors and refresh sessions', () => {
  const show = vi.fn();
  beforeEach(() => {
    show.mockClear();
    TestBed.configureTestingModule({ providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([globalErrorInterceptor, authInterceptor])),
      provideHttpClientTesting(),
      { provide: ToastrNotificationService, useValue: { show } },
    ] });
  });
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  const result = { accessToken: 'new-token', expiresAt: new Date(Date.now() + 900000).toISOString(),
    user: { id: '1', email: 'user@example.com', fullName: 'Test', roles: [] } };
  it('shares one refresh for concurrent 401 responses and retries both with the new token', () => {
    const http = TestBed.inject(HttpClient), requests = TestBed.inject(HttpTestingController);
    const received: string[] = [];
    http.get<string>('/api/orders').subscribe(v => received.push(v));
    http.get<string>('/api/customers').subscribe(v => received.push(v));
    requests.expectOne('/api/orders').flush({}, { status: 401, statusText: 'Unauthorized' });
    requests.expectOne('/api/customers').flush({}, { status: 401, statusText: 'Unauthorized' });
    const refresh = requests.expectOne('/api/auth/refresh');
    expect(refresh.request.withCredentials).toBe(true);
    refresh.flush(result);
    for (const url of ['/api/orders', '/api/customers']) {
      const retry = requests.expectOne(url);
      expect(retry.request.headers.get('Authorization')).toBe('Bearer new-token');
      retry.flush('ok');
    }
    expect(received).toEqual(['ok', 'ok']);
    expect(show).not.toHaveBeenCalled();
  });
  it('does not loop when refresh fails and emits one final notification', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const requests = TestBed.inject(HttpTestingController);
    let received: any;
    TestBed.inject(HttpClient).get('/api/orders').subscribe({ error: e => received = e });
    requests.expectOne('/api/orders').flush({}, { status: 401, statusText: 'Unauthorized' });
    requests.expectOne('/api/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(show).toHaveBeenCalledTimes(1);
    expect(wasHttpErrorHandled(received)).toBe(true);
    expect(navigate).toHaveBeenCalled();
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
  });
  it('reports a server failure without showing internal details and keeps the error available to forms', () => {
    let received: unknown;
    TestBed.inject(HttpClient).get('/api/products').subscribe({ error: e => received = e });
    TestBed.inject(HttpTestingController).expectOne('/api/products').flush(
      { detail: 'database-password and stack trace' }, { status: 500, statusText: 'Error' });
    expect(show).toHaveBeenCalledTimes(1);
    expect(show.mock.calls[0][0]).not.toContain('database-password');
    expect(wasHttpErrorHandled(received)).toBe(true);
  });
  it('supports opt-out for inline form errors', () => {
    TestBed.inject(HttpClient).post('/api/example', {}, {
      context: new HttpContext().set(SKIP_GLOBAL_ERROR, true),
    }).subscribe({ error: () => {} });
    TestBed.inject(HttpTestingController).expectOne('/api/example').flush({}, { status: 400, statusText: 'Bad request' });
    expect(show).not.toHaveBeenCalled();
  });
  it('shows the rate-limit message without retrying the request', () => {
    TestBed.inject(HttpClient).get('/api/products').subscribe({ error: () => {} });
    TestBed.inject(HttpTestingController).expectOne('/api/products').flush({}, { status: 429, statusText: 'Too many requests' });
    expect(show).toHaveBeenCalledTimes(1);
    expect(show.mock.calls[0][0]).toContain('Çok fazla istek');
  });
  it('restores a page session from the HttpOnly cookie and revokes it on logout', () => {
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const auth = TestBed.inject(AuthService), requests = TestBed.inject(HttpTestingController);
    let restored = false;
    auth.restoreSession().subscribe(ok => restored = ok);
    requests.expectOne('/api/auth/refresh').flush(result);
    expect(restored).toBe(true);
    expect(auth.isAuthenticated()).toBe(true);
    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
    const logout = requests.expectOne('/api/auth/logout');
    expect(logout.request.withCredentials).toBe(true);
    logout.flush(null, { status: 204, statusText: 'No content' });
  });
});
