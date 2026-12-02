import { Component, inject } from '@angular/core';
import { AccessService } from '../../../core/auth/access.service';

@Component({
  standalone: false,
  selector: 'app-admin-sidebar',
  templateUrl: './admin-sidebar.component.html',
  styleUrl: './admin-sidebar.component.scss',
})
export class AdminSidebarComponent {
  protected readonly access = inject(AccessService);
}
