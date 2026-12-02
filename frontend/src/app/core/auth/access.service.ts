import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import { AuthService } from './auth.service';

export interface ManagedRole { id: string; name: string; system: boolean; permissions: string[]; }
export interface ManagedUser { id: string; fullName: string; email: string; roleIds: string[]; }
export interface EndpointPermission { key: string; label: string; endpoint: string; }

const sections = ['products.read', 'products.create', 'products.stock', 'orders.read', 'customers.read'];

@Injectable({ providedIn: 'root' })
export class AccessService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly access = signal<{ userId: string | undefined; keys: string[] } | null>(null);

  can(key: string): boolean {
    if (this.auth.isAdmin()) return true;
    const access = this.access();
    return !!access && access.userId === this.auth.user()?.id && access.keys.includes(key);
  }

  canEnter(): boolean { return this.can('admin') || sections.some(section => this.can(section)); }

  refresh() {
    const userId = this.auth.user()?.id;
    return this.http.get<string[]>('/api/access/me').pipe(
      catchError(() => of([])),
      tap(keys => { if (this.auth.user()?.id === userId) this.access.set({ userId, keys }); }),
      map(() => this.canEnter()),
    );
  }

  roles() { return this.http.get<ManagedRole[]>('/api/access/roles'); }
  endpoints() { return this.http.get<EndpointPermission[]>('/api/access/endpoints'); }
  saveRole(name: string, id?: string) {
    return id ? this.http.put<void>('/api/access/roles/' + id, { name })
      : this.http.post<void>('/api/access/roles', { name });
  }
  deleteRole(id: string) { return this.http.delete<void>('/api/access/roles/' + id); }
  savePermissions(id: string, keys: string[]) {
    return this.http.put<void>('/api/access/roles/' + id + '/permissions', { keys });
  }
  users(page: number, search: string) {
    return this.http.get<{ items: ManagedUser[]; total: number; pageSize: number }>('/api/access/users', {
      params: new HttpParams().set('page', page).set('search', search),
    });
  }
  saveUserRoles(id: string, roleIds: string[]) {
    return this.http.put<void>('/api/access/users/' + id + '/roles', { roleIds });
  }
}
