import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { hubEvents } from './hub-events';

@Injectable({ providedIn: 'root' })
export class ShoppingRealtimeService {
  private readonly auth = inject(AuthService);
  private readonly accessToken = async (): Promise<string> => {
    await firstValueFrom(this.auth.restoreSession());
    const token = this.auth.token();
    if (!token) throw new Error('Oturum gerekli.');
    return token;
  };

  readonly basketChanges = hubEvents('/hubs/basket', 'BasketChanged', this.accessToken);
  readonly orderChanges = hubEvents('/hubs/orders', 'OrderChanged', this.accessToken);
}
