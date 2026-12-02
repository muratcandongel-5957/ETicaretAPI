import { HttpClient, HttpContext } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { SKIP_AUTH_REFRESH, SKIP_GLOBAL_ERROR } from '../../core/http/http-policies';

@Component({
  imports: [FormsModule, RouterLink],
  template: `
    <main class="container py-5" style="max-width: 520px">
      <a routerLink="/login">Giriş ekranına dön</a>
      <h1 class="h3 mt-4">{{ reset ? 'Yeni parola belirle' : 'Parolanızı mı unuttunuz?' }}</h1>
      @if (notice()) {
        <p class="alert alert-success mt-3" role="status">{{ notice() }}</p>
      } @else if (reset && !code) {
        <p class="alert alert-warning mt-3">Parola sıfırlama bağlantısı geçersiz.</p>
        <a routerLink="/forgot-password">Yeni bağlantı iste</a>
      } @else {
        <form #form="ngForm" (ngSubmit)="submit()" class="d-grid gap-3 mt-3">
          <div><label for="reset-email" class="form-label">E-posta</label>
            <input id="reset-email" name="email" class="form-control" type="email" required email
              maxlength="254" [(ngModel)]="email" [readOnly]="reset" autocomplete="email" /></div>
          @if (reset) {
            <div><label for="reset-password" class="form-label">Yeni parola</label>
              <input id="reset-password" name="password" class="form-control" type="password" required
                minlength="10" maxlength="100" [(ngModel)]="password" autocomplete="new-password" />
              <small class="text-secondary">En az 10 karakter, büyük ve küçük harf, rakam ve özel karakter kullanın.</small></div>
            <div><label for="reset-confirm" class="form-label">Parola tekrarı</label>
              <input id="reset-confirm" name="confirm" class="form-control" type="password" required
                maxlength="100" [(ngModel)]="confirm" autocomplete="new-password" /></div>
          }
          @if (error()) { <p class="text-danger" role="alert">{{ error() }}</p> }
          <button class="btn btn-primary" [disabled]="form.invalid || busy()">{{ reset ? 'Parolayı güncelle' : 'Sıfırlama bağlantısı gönder' }}</button>
        </form>
      }
    </main>`,
})
export class PasswordResetComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  readonly reset = this.route.snapshot.routeConfig?.path === 'reset-password';
  private readonly parameters = new URLSearchParams(this.route.snapshot.fragment ?? '');
  protected readonly code = this.parameters.get('code') ?? '';
  protected email = this.parameters.get('email') ?? '';
  protected password = '';
  protected confirm = '';
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  constructor() {
    if (this.reset && window.location.hash)
      history.replaceState(history.state, '', window.location.pathname + window.location.search);
  }

  protected submit(): void {
    if (this.busy()) return;
    if (this.reset && this.password !== this.confirm) {
      this.error.set('Parolalar eşleşmiyor.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    const context = new HttpContext().set(SKIP_GLOBAL_ERROR, true).set(SKIP_AUTH_REFRESH, true);
    const request: Observable<void> = this.reset
      ? this.http.post<void>('/api/auth/reset-password', { email: this.email, code: this.code, password: this.password }, { context })
      : this.http.post<void>('/api/auth/forgot-password', { email: this.email.trim() }, { context });
    request.pipe(finalize(() => this.busy.set(false))).subscribe({
      next: () => {
        if (this.reset) this.auth.clear();
        this.notice.set(this.reset ? 'Parolanız güncellendi. Yeni parolanızla giriş yapabilirsiniz.'
          : 'Bu e-postaya bağlı uygun bir hesap varsa sıfırlama bağlantısı gönderilecek.');
      },
      error: error => this.error.set(error.error?.errors?.join?.(' ')
        || (error.status === 429 ? 'Çok fazla istek gönderdiniz. Biraz sonra tekrar deneyin.' : 'İşlem tamamlanamadı. Tekrar deneyin.')),
    });
  }
}
