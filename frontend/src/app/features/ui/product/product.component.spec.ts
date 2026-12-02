import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { UiProductComponent } from './product.component';
import { UiProductModule } from './product.module';

describe('UiProductComponent pagination', () => {
  it('loads only the selected server page', async () => {
    TestBed.configureTestingModule({
      imports: [UiProductModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AlertifyService, useValue: { show: () => {} } },
      ],
    });

    const fixture = TestBed.createComponent(UiProductComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    requests.expectOne('/api/products/paged?page=1&pageSize=6').flush({
      items: [{ id: '1', name: 'Kalem', stock: 1, price: 10, createdDate: '', updatedDate: null }],
      totalCount: 7, page: 1, pageSize: 6,
    });
    expect(fixture.componentInstance.loading).toBe(false);
    expect(fixture.componentInstance.products.length).toBe(1);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading).toBe(false);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Kalem');

    fixture.componentInstance.onPage({ pageIndex: 1, pageSize: 6, length: 7 });
    requests.expectOne('/api/products/paged?page=2&pageSize=6').flush({
      items: [{ id: '2', name: 'Defter', stock: 2, price: 20, createdDate: '', updatedDate: null }],
      totalCount: 7, page: 2, pageSize: 6,
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Defter');
    expect(fixture.nativeElement.textContent).not.toContain('Kalem');
    requests.verify();
  });

  it('searches products with the selected filters and resets pagination', () => {
    TestBed.configureTestingModule({
      imports: [UiProductModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AlertifyService, useValue: { show: () => {} } },
      ],
    });

    const fixture = TestBed.createComponent(UiProductComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    requests.expectOne('/api/products/paged?page=1&pageSize=6').flush({
      items: [], totalCount: 0, page: 1, pageSize: 6,
    });

    fixture.componentInstance.filters = { name: ' Kalem ', minPrice: 10, inStock: true };
    fixture.componentInstance.applyFilters();
    const search = requests.expectOne(request => request.url === '/api/products/search');
    expect(search.request.params.get('name')).toBe('Kalem');
    expect(search.request.params.get('minPrice')).toBe('10');
    expect(search.request.params.get('inStock')).toBe('true');
    expect(search.request.params.has('maxPrice')).toBe(false);
    search.flush({ items: [], totalCount: 0, page: 1, pageSize: 6 });
    expect(fixture.componentInstance.pageIndex).toBe(0);
    requests.verify();
  });
});
