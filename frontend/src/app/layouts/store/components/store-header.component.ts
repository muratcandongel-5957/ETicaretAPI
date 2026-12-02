import { Component, effect, inject } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { BasketDialogService } from '../../../core/basket-dialog.service';
import { AccessService } from '../../../core/auth/access.service';

@Component({
  standalone: false,
  selector: 'app-store-header',
  templateUrl: './store-header.component.html',
  styleUrl: './store-header.component.scss',
})
export class StoreHeaderComponent {
  readonly auth = inject(AuthService);
  readonly basketDialog = inject(BasketDialogService);
  protected readonly access = inject(AccessService);

  constructor() {
    effect(onCleanup => {
      if (!this.auth.user() || this.auth.isAdmin()) return;
      const request = this.access.refresh().subscribe();
      onCleanup(() => request.unsubscribe());
    });
  }
}
