import { HttpClient, HttpContext } from '@angular/common/http';
import { Component, DestroyRef, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import type { IScannerControls } from '@zxing/browser';
import { finalize } from 'rxjs';
import { SKIP_GLOBAL_ERROR } from '../../../core/http/http-policies';

interface Inventory { id: string; name: string; stock: number; }

@Component({
  selector: 'app-stock',
  imports: [FormsModule],
  templateUrl: './stock.component.html',
  styleUrl: './stock.component.scss',
})
export class StockComponent implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly destroy = inject(DestroyRef);
  private camera?: IScannerControls;
  private cameraVersion = 0;
  readonly scanning = signal(false);
  readonly busy = signal(false);
  readonly product = signal<Inventory | null>(null);
  readonly error = signal('');
  readonly notice = signal('');
  stock: number | null = null;

  async startCamera(video: HTMLVideoElement): Promise<void> {
    if (this.scanning()) return;
    this.error.set('');
    this.scanning.set(true);
    const version = ++this.cameraVersion;
    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser');
      if (this.cameraVersion !== version) return;
      const camera = await new BrowserQRCodeReader().decodeFromVideoDevice(undefined, video, (result, _, controls) => {
        if (!result || this.cameraVersion !== version) return;
        controls.stop();
        this.stopCamera();
        this.read(result.getText());
      });
      if (this.cameraVersion === version) this.camera = camera;
      else camera.stop();
    } catch {
      if (this.cameraVersion !== version) return;
      this.stopCamera();
      this.error.set('Kamera açılamadı. İzinleri kontrol edin veya QR görseli yükleyin.');
    }
  }

  stopCamera(): void {
    this.cameraVersion++;
    this.camera?.stop();
    this.camera = undefined;
    this.scanning.set(false);
  }

  ngOnDestroy(): void { this.stopCamera(); }

  async fromFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.busy()) return;
    this.stopCamera();
    this.error.set('');
    this.busy.set(true);
    let code: string | undefined;
    const url = URL.createObjectURL(file);
    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser');
      code = (await new BrowserQRCodeReader().decodeFromImageUrl(url)).getText();
    } catch {
      this.error.set('Görselde okunabilir bir QR kod bulunamadı.');
    } finally {
      URL.revokeObjectURL(url);
      this.busy.set(false);
    }
    if (code && !this.destroy.destroyed) this.read(code);
  }

  save(): void {
    const product = this.product();
    if (!product || this.busy() || this.stock === null || !Number.isInteger(this.stock) ||
        this.stock < 0 || this.stock > 2147483647) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    this.http.put<Inventory>('/api/products/' + product.id + '/stock', {
      stock: this.stock, expectedStock: product.stock,
    }, { context: new HttpContext().set(SKIP_GLOBAL_ERROR, true) }).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false)),
    ).subscribe({
      next: updated => {
        this.product.set(updated);
        this.stock = updated.stock;
        this.notice.set('Stok güncellendi.');
      },
      error: error => {
        if (error.status === 409 && error.error?.product) {
          this.product.set(error.error.product);
          this.stock = error.error.product.stock;
          this.error.set('Stok başka bir işlemle değişti. Güncel değeri kontrol edip tekrar kaydedin.');
        } else this.error.set('Stok güncellenemedi.');
      },
    });
  }

  private read(code: string): void {
    this.product.set(null);
    this.notice.set('');
    const id = /^ecommerce:product:([\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})$/i.exec(code)?.[1];
    if (!id) { this.error.set('Bu QR kod bir ECommerce ürününü göstermiyor.'); return; }
    this.error.set('');
    this.busy.set(true);
    this.http.get<Inventory>('/api/products/' + id + '/inventory', {
      context: new HttpContext().set(SKIP_GLOBAL_ERROR, true),
    }).pipe(takeUntilDestroyed(this.destroy), finalize(() => this.busy.set(false))).subscribe({
      next: product => { this.product.set(product); this.stock = product.stock; },
      error: error => this.error.set(error.status === 404 ? 'Bu ürün artık mevcut değil.' : 'Ürün bilgisi alınamadı.'),
    });
  }
}
