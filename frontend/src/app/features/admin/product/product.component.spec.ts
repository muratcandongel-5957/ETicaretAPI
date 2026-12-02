import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { EMPTY, Subject } from 'rxjs';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { ToastrNotificationService } from '../../../core/notifications/toastr-notification.service';
import { ProductRealtimeService } from '../../../core/realtime/product-realtime.service';
import { AccessService } from '../../../core/auth/access.service';
import { AdminProductComponent } from './product.component';
import { AdminProductModule } from './product.module';
import { ProductImageDialogComponent } from './product-image-dialog.component';

describe('AdminProductComponent validation', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      { provide: ProductRealtimeService, useValue: { changes: EMPTY } },
      { provide: AccessService, useValue: { can: () => true } },
    ],
  }));

  it('opens the selected product image dialog with the product identity', async () => {
    const opened: { component: unknown; config: { data: { id: string; name: string }; width: string } }[] = [];
    TestBed.configureTestingModule({
      imports: [AdminProductModule],
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: AlertifyService, useValue: { show: () => {} } },
        { provide: ToastrNotificationService, useValue: { show: () => {} } },
        { provide: MatDialog, useValue: {
          open: (component: unknown, config: { data: { id: string; name: string }; width: string }) => {
            opened.push({ component, config });
            return {};
          },
        } },
      ],
    });

    const fixture = TestBed.createComponent(AdminProductComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    requests.expectOne('/api/products/manage/paged?page=1&pageSize=10').flush({
      items: [{ id: 'product-guid', name: 'Kırmızı Kalem', stock: 1, price: 10,
        createdDate: '', updatedDate: null }],
      totalCount: 1, page: 1, pageSize: 10,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const button = [...fixture.nativeElement.querySelectorAll('button')]
      .find((item: HTMLButtonElement) => item.textContent?.trim() === 'Görsel yükle') as HTMLButtonElement;
    button.click();

    expect(opened).toHaveLength(1);
    expect(opened[0].component).toBe(ProductImageDialogComponent);
    expect(opened[0].config.data).toEqual({ id: 'product-guid', name: 'Kırmızı Kalem' });
    expect(opened[0].config.width).toBe('960px');
    requests.verify();
  });

  it('shows server validation errors beside product fields', async () => {
    TestBed.configureTestingModule({
      imports: [AdminProductModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AlertifyService, useValue: { show: () => {} } },
        { provide: ToastrNotificationService, useValue: { show: () => {} } },
      ],
    });

    const fixture = TestBed.createComponent(AdminProductComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    requests.expectOne('/api/products/manage/paged?page=1&pageSize=10').flush({
      items: [], totalCount: 0, page: 1, pageSize: 10,
    });

    fixture.componentInstance.form = { name: 'Kalem', stock: 5, price: 20 };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.save();
    requests.expectOne('/api/products').flush(
      { title: 'Doğrulama hatası', errors: { name: ['Ürün adı geçersiz.'], stock: ['Stok geçersiz.'] } },
      { status: 400, statusText: 'Bad Request' },
    );
    fixture.detectChanges();

    expect(fixture.componentInstance.saving).toBe(false);
    expect(fixture.componentInstance.fieldErrors.name).toBe('Ürün adı geçersiz.');
    expect(fixture.nativeElement.textContent).toContain('Stok geçersiz.');
    requests.verify();
  });

  it('requests the selected page and renders only its products', async () => {
    TestBed.configureTestingModule({
      imports: [AdminProductModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AlertifyService, useValue: { show: () => {} } },
        { provide: ToastrNotificationService, useValue: { show: () => {} } },
      ],
    });

    const fixture = TestBed.createComponent(AdminProductComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    requests.expectOne('/api/products/manage/paged?page=1&pageSize=10').flush({
      items: [{ id: '1', name: 'Birinci', stock: 1, price: 10, createdDate: '', updatedDate: null }],
      totalCount: 12, page: 1, pageSize: 10,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Birinci');

    fixture.componentInstance.onPage({ pageIndex: 1, pageSize: 10, length: 12 });
    const secondPage = requests.expectOne('/api/products/manage/paged?page=2&pageSize=10');
    secondPage.flush({
      items: [{ id: '2', name: 'İkinci', stock: 2, price: 20, createdDate: '', updatedDate: null }],
      totalCount: 12, page: 2, pageSize: 10,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('İkinci');
    expect(fixture.nativeElement.textContent).not.toContain('Birinci');
    requests.verify();
  });

  it('deletes only after dialog confirmation and returns from an emptied last page', async () => {
    const confirmations: Subject<boolean | undefined>[] = [];
    TestBed.configureTestingModule({
      imports: [AdminProductModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AlertifyService, useValue: { show: () => {} } },
        { provide: ToastrNotificationService, useValue: { show: () => {} } },
        {
          provide: MatDialog,
          useValue: {
            open: () => {
              const confirmation = new Subject<boolean | undefined>();
              confirmations.push(confirmation);
              return { afterClosed: () => confirmation.asObservable() };
            },
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(AdminProductComponent);
    const requests = TestBed.inject(HttpTestingController);
    const firstPage = Array.from({ length: 10 }, (_, index) => ({
      id: String(index), name: `Ürün ${index}`, stock: 1, price: 10,
      createdDate: '', updatedDate: null,
    }));
    fixture.detectChanges();
    requests.expectOne('/api/products/manage/paged?page=1&pageSize=10').flush({
      items: firstPage, totalCount: 11, page: 1, pageSize: 10,
    });
    fixture.componentInstance.onPage({ pageIndex: 1, pageSize: 10, length: 11 });
    requests.expectOne('/api/products/manage/paged?page=2&pageSize=10').flush({
      items: [{ id: 'last', name: 'Son ürün', stock: 1, price: 10, createdDate: '', updatedDate: null }],
      totalCount: 11, page: 2, pageSize: 10,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const deleteButton = [...fixture.nativeElement.querySelectorAll('button')]
      .find((button: HTMLButtonElement) => button.textContent?.trim() === 'Sil') as HTMLButtonElement;
    expect(deleteButton).toBeTruthy();
    deleteButton.click();
    deleteButton.click();
    expect(confirmations.length).toBe(1);
    requests.expectNone((request) => request.method === 'DELETE');
    confirmations[0].next(false);
    confirmations[0].complete();
    requests.expectNone((request) => request.method === 'DELETE');

    deleteButton.click();
    expect(confirmations.length).toBe(2);
    confirmations[1].next(true);
    confirmations[1].complete();
    const deletion = requests.expectOne('/api/products/last');
    expect(deletion.request.method).toBe('DELETE');
    deletion.flush(null, { status: 204, statusText: 'No Content' });
    requests.expectOne('/api/products/manage/paged?page=1&pageSize=10').flush({
      items: firstPage, totalCount: 10, page: 1, pageSize: 10,
    });

    expect(fixture.componentInstance.pageIndex).toBe(0);
    requests.verify();
  });
});
