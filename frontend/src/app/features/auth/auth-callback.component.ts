import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, safeReturnUrl } from '../../core/auth/auth.service';
@Component({ standalone: true, template: '<p class="container py-5" role="status">{{ message }}</p>' })
export class AuthCallbackComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  message = 'Giriş tamamlanıyor…';
  ngOnInit(): void {
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    history.replaceState(null, '', window.location.pathname);
    if (!token) { void this.router.navigateByUrl('/login?externalError=true'); return; }
    try {
      this.auth.completeExternal(token).subscribe({
        next: () => {
          const target = safeReturnUrl(sessionStorage.getItem('auth.returnUrl'));
          sessionStorage.removeItem('auth.returnUrl');
          void this.router.navigateByUrl(target);
        },
        error: () => { this.auth.clear(); void this.router.navigateByUrl('/login?externalError=true'); },
      });
    } catch { this.auth.clear(); void this.router.navigateByUrl('/login?externalError=true'); }
  }
}
