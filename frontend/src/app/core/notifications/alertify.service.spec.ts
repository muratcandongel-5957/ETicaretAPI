import { TestBed } from '@angular/core/testing';
import alertify from 'alertifyjs';
import { AlertifyService } from './alertify.service';
import { MessageType } from './message-type';

describe('AlertifyService', () => {
  afterEach(() => alertify.dismissAll());

  it('shows a success notification', () => {
    const service = TestBed.inject(AlertifyService);

    service.show('Ürün oluşturuldu.', MessageType.Success, 0);

    const notification = document.querySelector('.alertify-notifier .ajs-message.ajs-success');
    expect(notification?.textContent).toContain('Ürün oluşturuldu.');
  });

  it('renders notification text without interpreting HTML', () => {
    const service = TestBed.inject(AlertifyService);

    service.show('<img src=x onerror=alert(1)>', MessageType.Notify, 0);

    const notification = document.querySelector('.alertify-notifier .ajs-message.ajs-notify');
    expect(notification?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(notification?.querySelector('img')).toBeNull();
  });
});
