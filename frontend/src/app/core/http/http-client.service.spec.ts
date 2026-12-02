import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CatalogApiService, Product } from '../catalog-api.service';
import { HttpClientService } from './http-client.service';
import { ProductService } from '../../features/admin/product/product.service';
import { ProductImageService } from '../../features/admin/product/product-image.service';

describe('HttpClientService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('builds controller and id URLs for the existing catalog API', () => {
    const catalog = TestBed.inject(CatalogApiService);
    const requests = TestBed.inject(HttpTestingController);
    let products: Product[] = [];

    catalog.getProducts().subscribe((value) => products = value);
    requests.expectOne('/api/products').flush([]);
    expect(products).toEqual([]);

    catalog.getProduct('a/b').subscribe();
    requests.expectOne('/api/products/a%2Fb').flush({
      id: 'a/b', name: 'Ürün', stock: 1, price: 10, createdDate: '', updatedDate: null,
    });
  });

  it('passes pagination parameters to the products endpoint', () => {
    const catalog = TestBed.inject(CatalogApiService);
    const requests = TestBed.inject(HttpTestingController);
    catalog.getProductsPage(2, 5).subscribe();
    const request = requests.expectOne('/api/products/paged?page=2&pageSize=5');
    expect(request.request.method).toBe('GET');
    request.flush({ items: [], totalCount: 12, page: 2, pageSize: 5 });
  });

  it('supports an action, custom base URL, headers and a full endpoint', () => {
    const client = TestBed.inject(HttpClientService);
    const requests = TestBed.inject(HttpTestingController);

    client.get({ baseUrl: 'https://example.test/api/', controller: 'products', action: 'search',
      headers: new HttpHeaders({ 'X-Request': 'test' }) }).subscribe();
    const action = requests.expectOne('https://example.test/api/products/search');
    expect(action.request.headers.get('X-Request')).toBe('test');
    action.flush([]);

    client.get({ fullEndPoint: 'https://example.test/custom' }).subscribe();
    requests.expectOne('https://example.test/custom').flush({ ok: true });
  });

  it('sends typed POST and PUT bodies to product endpoints', () => {
    const catalog = TestBed.inject(CatalogApiService);
    const productService = TestBed.inject(ProductService);
    const requests = TestBed.inject(HttpTestingController);
    const input = { name: 'Kalem', stock: 5, price: 20 };

    productService.create(input).subscribe();
    const created = requests.expectOne('/api/products');
    expect(created.request.method).toBe('POST');
    expect(created.request.body).toEqual(input);
    created.flush({ id: '1', ...input, createdDate: '', updatedDate: null });

    catalog.updateProduct('1', input).subscribe();
    const updated = requests.expectOne('/api/products/1');
    expect(updated.request.method).toBe('PUT');
    expect(updated.request.body).toEqual(input);
    updated.flush({ id: '1', ...input, createdDate: '', updatedDate: null });
  });

  it('rejects requests without a controller or full endpoint', () => {
    expect(() => TestBed.inject(HttpClientService).get({})).toThrowError(
      'controller veya fullEndPoint belirtilmelidir.',
    );
  });

  it('sends product images as multipart form data with progress events', () => {
    const service = TestBed.inject(ProductImageService);
    const requests = TestBed.inject(HttpTestingController);
    const file = new File(['image'], 'sample.png', { type: 'image/png' });

    service.upload('product-id', [file]).subscribe();
    const upload = requests.expectOne('/api/products/images/product-id');
    expect(upload.request.method).toBe('POST');
    expect(upload.request.reportProgress).toBe(true);
    expect(upload.request.headers.has('Content-Type')).toBe(false);
    expect(upload.request.body instanceof FormData).toBe(true);
    expect((upload.request.body as FormData).get('files')).toEqual(file);
    upload.flush([]);
  });
});
