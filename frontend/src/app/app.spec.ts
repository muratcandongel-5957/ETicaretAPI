import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { EMPTY } from 'rxjs';

import { App } from './app';
import { AppModule } from './app.module';
import { AuthService } from './core/auth/auth.service';
import { ProductRealtimeService } from './core/realtime/product-realtime.service';
import { ShoppingRealtimeService } from './core/realtime/shopping-realtime.service';

describe('App layouts', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule],
      providers: [
        provideHttpClientTesting(),
        { provide: ProductRealtimeService, useValue: { changes: EMPTY } },
        { provide: ShoppingRealtimeService, useValue: { basketChanges: EMPTY, orderChanges: EMPTY } },
      ],
    }).compileComponents();
  });

  it('creates the router host', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows the store layout on a store route', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/products');
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.store-layout')).toBeTruthy();
    expect(page.querySelector('.store-brand')?.textContent).toContain('ECommerce');
    expect(page.querySelector('.admin-layout')).toBeNull();
    expect(page.querySelector('#store-content')?.textContent).toContain('Ürünler');
  });

  it('shows the admin layout on an admin route', async () => {
    vi.spyOn(TestBed.inject(AuthService), 'isAuthenticated').mockReturnValue(true);
    vi.spyOn(TestBed.inject(AuthService), 'isAdmin').mockReturnValue(true);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/admin/orders');
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.admin-layout')).toBeTruthy();
    expect(page.querySelector('.store-layout')).toBeNull();
    expect(page.querySelector('#admin-content')?.textContent).toContain('Siparişler');
    expect(page.querySelector('nav[aria-label="Yönetim sayfaları"] a.active')?.textContent).toContain('Siparişler');
  });
  it('renders the Material product form in the admin layout', async () => {
    vi.spyOn(TestBed.inject(AuthService), 'isAuthenticated').mockReturnValue(true);
    vi.spyOn(TestBed.inject(AuthService), 'isAdmin').mockReturnValue(true);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/admin/products');
    await fixture.whenStable();
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('.admin-layout')).toBeTruthy();
    expect(page.querySelectorAll('mat-form-field').length).toBe(3);
    expect(page.querySelector('button[mat-flat-button]')?.textContent).toContain('Oluştur');
  });
});
