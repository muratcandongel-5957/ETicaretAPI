import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { AccessService, EndpointPermission, ManagedRole, ManagedUser } from '../../../core/auth/access.service';
import { DialogService } from '../../../shared/dialog/dialog.service';

@Component({
  selector: 'app-access-management',
  imports: [FormsModule],
  templateUrl: './access-management.component.html',
})
export class AccessManagementComponent {
  private readonly access = inject(AccessService);
  private readonly dialogs = inject(DialogService);
  readonly section = inject(ActivatedRoute).snapshot.data['section'] as 'roles' | 'permissions' | 'users';
  readonly roles = signal<ManagedRole[]>([]);
  readonly endpoints = signal<EndpointPermission[]>([]);
  readonly users = signal<ManagedUser[]>([]);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  roleId = '';
  roleName = '';
  permissionKeys: string[] = [];
  selectedUser: ManagedUser | null = null;
  selectedRoleIds: string[] = [];
  page = 1;
  search = '';
  readonly total = signal(0);
  readonly pageSize = signal(20);

  constructor() {
    this.loadRoles();
    if (this.section === 'permissions')
      this.access.endpoints().subscribe({ next: endpoints => this.endpoints.set(endpoints), error: () => this.failed() });
    if (this.section === 'users') this.loadUsers();
  }

  loadRoles(): void {
    this.access.roles().subscribe({
      next: roles => {
        this.roles.set(roles);
        if (this.roleId && !roles.some(role => role.id === this.roleId)) this.selectRole('');
      },
      error: () => this.failed(),
    });
  }

  selectRole(id: string): void {
    this.roleId = id;
    const role = this.roles().find(item => item.id === id);
    this.roleName = role?.name ?? '';
    this.permissionKeys = [...(role?.permissions ?? [])];
  }

  saveRole(): void {
    const name = this.roleName.trim();
    if (!name) return;
    this.run(this.access.saveRole(name, this.roleId || undefined), () => {
      this.selectRole('');
      this.loadRoles();
    });
  }

  deleteRole(role: ManagedRole): void {
    this.dialogs.confirm({ title: 'Rolü sil', message: role.name + ' rolü ve bu role verilen izinler kaldırılacak.',
      confirmLabel: 'Rolü sil' })
      .subscribe(confirmed => {
        if (confirmed) this.run(this.access.deleteRole(role.id), () => this.loadRoles());
      });
  }

  toggle(keys: string[], key: string, checked: boolean): void {
    const position = keys.indexOf(key);
    if (checked && position < 0) keys.push(key);
    if (!checked && position >= 0) keys.splice(position, 1);
  }

  savePermissions(): void {
    if (this.roleId) this.run(this.access.savePermissions(this.roleId, this.permissionKeys), () => this.loadRoles());
  }

  loadUsers(page = this.page): void {
    this.page = page;
    this.selectedUser = null;
    this.access.users(page, this.search.trim()).subscribe({
      next: result => {
        this.users.set(result.items);
        this.total.set(result.total);
        this.pageSize.set(result.pageSize);
      },
      error: () => this.failed(),
    });
  }

  selectUser(user: ManagedUser): void {
    this.selectedUser = user;
    this.selectedRoleIds = [...user.roleIds];
  }

  saveUser(): void {
    if (this.selectedUser)
      this.run(this.access.saveUserRoles(this.selectedUser.id, this.selectedRoleIds), () => this.loadUsers());
  }

  roleNameFor(id: string): string { return this.roles().find(role => role.id === id)?.name ?? ''; }

  private failed(): void { this.error.set('Veriler yüklenemedi. Tekrar deneyin.'); }

  private run(request: Observable<void>, updated: () => void): void {
    if (this.busy()) return;
    this.error.set('');
    this.notice.set('');
    this.busy.set(true);
    request.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => { this.notice.set('Değişiklik kaydedildi.'); updated(); },
      error: error => this.error.set(error.error?.message ?? 'Değişiklik kaydedilemedi.'),
    });
  }
}
