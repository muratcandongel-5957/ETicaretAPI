import { inject, Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { MessageType } from './message-type';

@Injectable({ providedIn: 'root' })
export class ToastrNotificationService {
  private readonly toastr = inject(ToastrService);

  show(message: string, type: MessageType = MessageType.Message, title?: string, timeOut = 4000): void {
    const options = { timeOut };

    switch (type) {
      case MessageType.Error:
        this.toastr.error(message, title ?? 'Hata', options);
        break;
      case MessageType.Success:
        this.toastr.success(message, title ?? 'Başarılı', options);
        break;
      case MessageType.Warning:
        this.toastr.warning(message, title ?? 'Uyarı', options);
        break;
      case MessageType.Notify:
        this.toastr.show(message, title ?? 'Bildirim', options, 'toast-notify');
        break;
      case MessageType.Message:
        this.toastr.info(message, title ?? 'Bilgi', options);
        break;
    }
  }
}
