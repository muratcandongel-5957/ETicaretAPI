import { HttpEvent } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService } from '../../../core/http/http-client.service';

export interface ProductImage {
  id: string;
  fileName: string;
  path: string;
  fileType: 'ProductImage';
  url: string;
  sizeBytes: number;
  contentType: string;
  createdDate: string;
}

@Injectable({ providedIn: 'root' })
export class ProductImageService {
  private readonly client = inject(HttpClientService);
  private readonly endpoint = { controller: 'products', action: 'images' };

  list(productId: string): Observable<ProductImage[]> {
    return this.client.get<ProductImage[]>(this.endpoint, productId);
  }

  upload(productId: string, files: File[]): Observable<HttpEvent<ProductImage[]>> {
    const body = new FormData();
    files.forEach(file => body.append('files', file, file.name));
    return this.client.upload<ProductImage[]>(this.endpoint, productId, body);
  }
}
