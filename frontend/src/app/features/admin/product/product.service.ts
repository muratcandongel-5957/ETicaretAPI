import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductInput } from '../../../core/catalog-api.service';
import { HttpClientService } from '../../../core/http/http-client.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly client = inject(HttpClientService);

  create(input: ProductInput): Observable<Product> {
    return this.client.post<Product, ProductInput>({ controller: 'products' }, input);
  }

  delete(id: string): Observable<void> {
    return this.client.delete<void>({ controller: 'products' }, id);
  }
}
