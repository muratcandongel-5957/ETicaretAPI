import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Product } from '../../../core/catalog-api.service';

@Component({
  selector: 'app-product-qr',
  imports: [MatDialogModule],
  template: `
    <h2 mat-dialog-title>Ürün QR kodu</h2>
    <mat-dialog-content class="text-center">
      <p>{{ product.name }}</p>
      @if (url(); as qr) {
        <img [src]="qr" width="232" height="232" class="img-fluid" [alt]="product.name + ' ürün QR kodu'" />
        <a class="btn btn-outline-primary d-block mt-3" [href]="qr" [download]="product.id + '.png'">PNG indir</a>
      } @else { <p role="status">{{ failed() ? 'QR kod alınamadı.' : 'QR kod hazırlanıyor…' }}</p> }
    </mat-dialog-content>
    <mat-dialog-actions align="end"><button class="btn btn-outline-secondary" mat-dialog-close>Kapat</button></mat-dialog-actions>`,
})
export class ProductQrComponent {
  protected readonly product = inject<Product>(MAT_DIALOG_DATA);
  protected readonly url = signal('');
  protected readonly failed = signal(false);

  constructor() {
    const destroy = inject(DestroyRef);
    inject(HttpClient).get('/api/products/' + this.product.id + '/qr', { responseType: 'blob' })
      .pipe(takeUntilDestroyed(destroy)).subscribe({
        next: image => {
          const url = URL.createObjectURL(image);
          this.url.set(url);
          destroy.onDestroy(() => URL.revokeObjectURL(url));
        },
        error: () => this.failed.set(true),
      });
  }
}
