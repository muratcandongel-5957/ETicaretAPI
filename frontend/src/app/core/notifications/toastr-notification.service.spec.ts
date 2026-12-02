import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastrModule, ToastrService } from 'ngx-toastr';
import { MessageType } from './message-type';
import { ToastrNotificationService } from './toastr-notification.service';

describe('ToastrNotificationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ToastrModule.forRoot({
          timeOut: 0,
          enableHtml: false,
          toastClass: 'ngx-toastr app-toast',
        }),
      ],
    });
  });

  afterEach(() => TestBed.inject(ToastrService).clear());

  it('shows a customized success toast', () => {
    TestBed.inject(ToastrNotificationService).show('Ürün oluşturuldu.', MessageType.Success);
    TestBed.inject(ApplicationRef).tick();

    const toast = document.querySelector('.toast-container .app-toast.toast-success');
    expect(toast?.textContent).toContain('Ürün oluşturuldu.');
  });

  it('keeps dynamic text inert', () => {
    TestBed.inject(ToastrNotificationService).show('<img src=x onerror=alert(1)>', MessageType.Notify);
    TestBed.inject(ApplicationRef).tick();

    const toast = document.querySelector('.toast-container .app-toast.toast-notify');
    expect(toast?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(toast?.querySelector('img')).toBeNull();
  });
});
