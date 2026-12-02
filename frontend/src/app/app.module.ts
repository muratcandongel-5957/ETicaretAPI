import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ToastrModule } from 'ngx-toastr';

import { App } from './app';
import { authInterceptor } from './core/auth/auth.interceptor';
import { globalErrorInterceptor } from './core/http/global-error.interceptor';
import { AppRoutingModule } from './app-routing.module';
import { loadingInterceptor } from './core/loading/loading.interceptor';
import { LoadingOverlayComponent } from './shared/loading-overlay/loading-overlay.component';

@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    LoadingOverlayComponent,
    AppRoutingModule,
    ToastrModule.forRoot({
      positionClass: 'toast-top-right',
      toastClass: 'ngx-toastr app-toast',
      timeOut: 4000,
      closeButton: true,
      progressBar: true,
      preventDuplicates: true,
      maxOpened: 3,
      autoDismiss: true,
      enableHtml: false,
      tapToDismiss: false,
    }),
  ],
  providers: [provideHttpClient(withXhr(), withInterceptors([globalErrorInterceptor, authInterceptor, loadingInterceptor]))],
  bootstrap: [App],
})
export class AppModule {}
