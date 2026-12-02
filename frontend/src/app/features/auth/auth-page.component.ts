import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, safeReturnUrl } from '../../core/auth/auth.service';

@Component({
  selector: 'app-auth-page', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <main class="container py-5" style="max-width:520px">
    <a routerLink="/">ECommerce</a>
    <h1 class="h3 mt-4">{{ register ? 'Hesap oluştur' : 'Giriş yap' }}</h1>
    <p class="text-muted">{{ register ? 'Alışverişe başlamak için bilgilerinizi girin.' : 'Hesabınıza giriş yapın.' }}</p>
    <form #form="ngForm" (ngSubmit)="submit()" class="d-grid gap-3">
      <div *ngIf="register"><label for="fullName" class="form-label">Ad soyad</label>
        <input id="fullName" name="fullName" class="form-control" [(ngModel)]="fullName" required minlength="2" maxlength="100" autocomplete="name"></div>
      <div><label for="email" class="form-label">E-posta</label>
        <input id="email" name="email" class="form-control" type="email" [(ngModel)]="email" required email maxlength="254" autocomplete="email"></div>
      <div><label for="password" class="form-label">Parola</label>
        <input id="password" name="password" class="form-control" type="password" [(ngModel)]="password" required
          [minlength]="register ? 10 : 1" maxlength="100" [autocomplete]="register ? 'new-password' : 'current-password'">
        <small *ngIf="register">En az 10 karakter, büyük/küçük harf, rakam ve özel karakter kullanın.</small></div>
      <div *ngIf="register"><label for="confirm" class="form-label">Parola tekrarı</label>
        <input id="confirm" name="confirm" class="form-control" type="password" [(ngModel)]="confirm" required autocomplete="new-password"></div>
      <p *ngIf="error" class="text-danger" role="alert">{{ error }}</p>
      <button class="btn btn-primary" [disabled]="form.invalid || busy">{{ busy ? 'Bekleyin…' : register ? 'Kayıt ol' : 'Giriş yap' }}</button>
    </form>
    @if (!register) { <a class="d-inline-block mt-3" routerLink="/forgot-password">Parolamı unuttum</a> }
    <div class="d-grid gap-2 mt-3">
      <button *ngFor="let provider of providers" class="btn btn-outline-secondary" (click)="external(provider)">{{ provider }} ile devam et</button>
    </div>
    <p class="mt-3"><a [routerLink]="register ? '/login' : '/register'" [queryParams]="{ returnUrl: returnUrl }">{{ register ? 'Zaten hesabım var' : 'Yeni hesap oluştur' }}</a></p>
  </main>`,
})
export class AuthPageComponent {
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly changeDetector = inject(ChangeDetectorRef);
  readonly register = this.route.snapshot.routeConfig?.path === 'register';
  readonly returnUrl = safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
  fullName = ''; email = ''; password = ''; confirm = ''; busy = false;
  error = this.route.snapshot.queryParamMap.has('logoutError') ? 'Çıkış sunucuda doğrulanamadı. Bağlantınız düzeldiğinde tekrar çıkış yapın.'
    : this.route.snapshot.queryParamMap.has('externalError') ? 'Sosyal giriş tamamlanamadı. Aynı e-posta ile kayıtlı hesabınız varsa parola ile giriş yapın.' : '';
  providers: string[] = [];
  constructor() { this.auth.providers().subscribe({ next: p => { this.providers = p; this.changeDetector.markForCheck(); }, error: () => {} }); }
  external(provider: string): void { this.auth.external(provider, this.returnUrl); }
  submit(): void {
    if (this.busy) return;
    if (this.register && this.password !== this.confirm) { this.error = 'Parolalar eşleşmiyor.'; return; }
    this.busy = true; this.error = '';
    const request = this.register ? this.auth.register({ fullName: this.fullName, email: this.email, password: this.password })
      : this.auth.login({ email: this.email, password: this.password });
    request.subscribe({
      next: () => { this.busy = false; void this.router.navigateByUrl(this.returnUrl); },
      error: e => { this.busy = false; this.error = e.error?.errors?.join?.(' ') || 'İşlem tamamlanamadı. Bilgilerinizi kontrol edin.'; this.changeDetector.markForCheck(); },
    });
  }
}
