import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastrNotificationService } from '../notifications/toastr-notification.service';
import { MessageType } from '../notifications/message-type';
import { isLocalApi, markHttpErrorHandled, SKIP_GLOBAL_ERROR } from './http-policies';

export const globalErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const notifications = inject(ToastrNotificationService);
  const skip = request.context.get(SKIP_GLOBAL_ERROR) || !isLocalApi(request.url) ||
    new URL(request.url, window.location.origin).pathname.startsWith('/api/health');
  return next(request).pipe(catchError((error: unknown) => {
    if (!skip && error instanceof HttpErrorResponse) {
      const messages: Record<number, string> = {
        0: 'Sunucuya ulaşılamıyor. Bağlantınızı kontrol edin.',
        400: 'Gönderilen bilgileri kontrol edin.',
        401: 'Oturumunuz sona erdi. Yeniden giriş yapın.',
        403: 'Bu işlem için yetkiniz yok.',
        404: 'İstenen kayıt bulunamadı.',
        409: 'Kayıt başka bir işlemle çakıştı. Sayfayı yenileyin.',
        422: 'Form alanlarını kontrol edin.',
        429: 'Çok fazla istek gönderildi. Biraz bekleyip tekrar deneyin.',
      };
      const message = error.status >= 500 ? 'Sunucuda bir hata oluştu. Lütfen tekrar deneyin.'
        : messages[error.status] ?? 'İşlem tamamlanamadı. Lütfen tekrar deneyin.';
      markHttpErrorHandled(error);
      notifications.show(message, MessageType.Error);
    }
    // Form alanı hataları ve bileşen yükleniyor durumu için hata çağırana iletilir.
    return throwError(() => error);
  }));
};
