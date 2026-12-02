import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({ standalone: true, imports: [RouterLink], template: '<main class="container py-5"><h1>Erişim yetkiniz yok</h1><p>Bu sayfa yönetici yetkisi gerektirir.</p><a routerLink="/">Mağazaya dön</a></main>' })
export class ForbiddenComponent {}
