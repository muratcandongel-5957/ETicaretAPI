import { HttpContextToken } from '@angular/common/http';
export const SKIP_GLOBAL_ERROR = new HttpContextToken<boolean>(() => false);
export const SKIP_AUTH_REFRESH = new HttpContextToken<boolean>(() => false);
const handled = new WeakSet<object>();
export function markHttpErrorHandled(error: object): void { handled.add(error); }
export function wasHttpErrorHandled(error: unknown): boolean {
  return typeof error === 'object' && error !== null && handled.has(error);
}
export function isLocalApi(url: string): boolean {
  const target = new URL(url, window.location.origin);
  return target.origin === window.location.origin && target.pathname.startsWith('/api/');
}
