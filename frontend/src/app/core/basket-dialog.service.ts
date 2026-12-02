import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { DialogService } from '../shared/dialog/dialog.service';
import { AuthService } from './auth/auth.service';
import { MessageType } from './notifications/message-type';
import { ToastrNotificationService } from './notifications/toastr-notification.service';

@Injectable({ providedIn: 'root' })
export class BasketDialogService {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialogs = inject(DialogService);
  private readonly notifications = inject(ToastrNotificationService);
  private openOrOpening = false;

  async open(): Promise<void> {
    if (this.openOrOpening) return;
    this.openOrOpening = true;
    try {
      if (!await firstValueFrom(this.auth.restoreSession())) {
        await this.router.navigate(['/login'], { queryParams: { returnUrl: '/basket' } });
        return;
      }

      const { BasketDialogComponent } = await import('../features/ui/basket/basket-dialog.component');
      const dialog = this.dialogs.open(BasketDialogComponent, undefined, {
        width: '760px', ariaLabelledBy: 'basket-dialog-title', autoFocus: 'first-heading',
      });
      await firstValueFrom(dialog.afterClosed());
    } catch {
      this.notifications.show('Sepet penceresi açılamadı.', MessageType.Error);
    } finally {
      this.openOrOpening = false;
    }
  }
}
