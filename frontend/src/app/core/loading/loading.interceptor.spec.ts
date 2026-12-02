import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { loadingInterceptor, SKIP_LOADING } from './loading.interceptor';
import { LoadingService } from './loading.service';

describe('loading interceptor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify({ ignoreCancelled: true }));

  it('keeps the spinner active until concurrent requests finish, including errors', () => {
    const http = TestBed.inject(HttpClient);
    const requests = TestBed.inject(HttpTestingController);
    const loading = TestBed.inject(LoadingService);

    http.get('/api/products').subscribe();
    http.get('/api/orders').subscribe({ error: () => {} });
    expect(loading.pending()).toBe(2);

    requests.expectOne('/api/products').flush([]);
    expect(loading.pending()).toBe(1);

    requests.expectOne('/api/orders').flush('Server error', { status: 500, statusText: 'Error' });
    expect(loading.pending()).toBe(0);
    expect(loading.visible()).toBe(false);
  });

  it('stops when a request is cancelled and ignores health checks', () => {
    const http = TestBed.inject(HttpClient);
    const requests = TestBed.inject(HttpTestingController);
    const loading = TestBed.inject(LoadingService);

    http.get('/api/health').subscribe();
    http.get('/api/products', { context: new HttpContext().set(SKIP_LOADING, true) }).subscribe();
    expect(loading.pending()).toBe(0);

    const subscription = http.get('/api/customers').subscribe();
    expect(loading.pending()).toBe(1);
    subscription.unsubscribe();
    expect(loading.pending()).toBe(0);

    requests.expectOne('/api/health').flush({ status: 'ok' });
    requests.expectOne('/api/products').flush([]);
  });

  it('waits before showing the overlay', () => {
    vi.useFakeTimers();
    try {
      const loading = TestBed.inject(LoadingService);
      loading.start();
      vi.advanceTimersByTime(199);
      expect(loading.visible()).toBe(false);
      vi.advanceTimersByTime(1);
      expect(loading.visible()).toBe(true);
      loading.stop();
      expect(loading.visible()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
