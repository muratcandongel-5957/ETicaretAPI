import { HttpClient, HttpEvent } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { RequestParameters } from './request-parameters';
import { HttpContext } from '@angular/common/http';
import { SKIP_LOADING } from '../loading/loading.interceptor';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api',
});

@Injectable({ providedIn: 'root' })
export class HttpClientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(request: RequestParameters, id?: string): Observable<T> {
    return this.http.get<T>(this.url(request, id), {
      headers: request.headers,
      params: request.params,
      context: request.context,
    });
  }

  post<TResponse, TBody>(request: RequestParameters, body: TBody): Observable<TResponse> {
    return this.http.post<TResponse>(this.url(request), body, { headers: request.headers, context: request.context });
  }

  upload<T>(request: RequestParameters, id: string, body: FormData): Observable<HttpEvent<T>> {
    return this.http.post<T>(this.url(request, id), body, {
      headers: request.headers,
      context: (request.context ?? new HttpContext()).set(SKIP_LOADING, true),
      observe: 'events',
      reportProgress: true,
    });
  }

  put<TResponse, TBody>(request: RequestParameters, id: string, body: TBody): Observable<TResponse> {
    return this.http.put<TResponse>(this.url(request, id), body, { headers: request.headers, context: request.context });
  }

  delete<T>(request: RequestParameters, id: string): Observable<T> {
    return this.http.delete<T>(this.url(request, id), { headers: request.headers, context: request.context });
  }

  private url(request: RequestParameters, id?: string): string {
    if (request.fullEndPoint) {
      return request.fullEndPoint;
    }

    if (!request.controller?.trim()) {
      throw new Error('controller veya fullEndPoint belirtilmelidir.');
    }

    const base = (request.baseUrl ?? this.baseUrl).replace(/\/+$/, '');
    const segments = [request.controller, request.action]
      .filter((segment): segment is string => !!segment)
      .flatMap((segment) => segment.split('/').filter(Boolean))
      .map(encodeURIComponent);

    if (id) {
      segments.push(encodeURIComponent(id));
    }

    return `${base}/${segments.join('/')}`;
  }
}
