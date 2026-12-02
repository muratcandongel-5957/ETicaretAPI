import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import alertify from 'alertifyjs';
import { MessageType } from './message-type';

@Injectable({ providedIn: 'root' })
export class AlertifyService {
  private readonly document = inject(DOCUMENT);

  constructor() {
    alertify.set('notifier', 'position', 'top-right');
  }

  show(message: string, type: MessageType = MessageType.Message, seconds = 4): void {
    const content = this.document.createElement('span');
    content.textContent = message;
    alertify.notify(content, type, seconds);
  }
}
