import { wasHttpErrorHandled } from '../../../core/http/http-policies';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { CatalogApiService, Product, ProductInput } from '../../../core/catalog-api.service';
import { ProductRealtimeService } from '../../../core/realtime/product-realtime.service';
import { AccessService } from '../../../core/auth/access.service';
import { ProductQrComponent } from './product-qr.component';
import { validationErrors } from '../../../core/http/validation-errors';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { MessageType } from '../../../core/notifications/message-type';
import { ToastrNotificationService } from '../../../core/notifications/toastr-notification.service';
import { DialogService } from '../../../shared/dialog/dialog.service';
import { ProductService } from './product.service';
import { ProductImageDialogComponent, ProductImageDialogData } from './product-image-dialog.component';

@Component({
  standalone: false,
  selector: 'app-admin-product',
  templateUrl: './product.component.html',
})
export class AdminProductComponent implements OnInit, OnDestroy {
  protected readonly access = inject(AccessService);
  private readonly catalog = inject(CatalogApiService);
  private readonly realtime = inject(ProductRealtimeService);
  private readonly productService = inject(ProductService);
  private readonly notifications = inject(AlertifyService);
  private readonly toasts = inject(ToastrNotificationService);
  private readonly dialogs = inject(DialogService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private listRequest?: Subscription;
  private changes?: Subscription;

  readonly displayedColumns = ['name', 'stock', 'price', 'actions'];
  readonly pageSizeOptions = [5, 10, 25, 50];
  products: Product[] = [];
  totalCount = 0;
  pageIndex = 0;
  pageSize = 10;
  form: ProductInput = { name: '', stock: 0, price: 0 };
  fieldErrors: Partial<Record<keyof ProductInput, string>> = {};
  editingId: string | null = null;
  loading = true;
  saving = false;
  error = '';
  message = '';

  ngOnInit(): void {
    if (!this.access.can('products.read')) {
      this.loading = false;
      return;
    }
    this.loadProducts();
    this.changes = this.realtime.changes.subscribe(() => this.loadProducts());
  }

  ngOnDestroy(): void {
    this.listRequest?.unsubscribe();
    this.changes?.unsubscribe();
  }

  loadProducts(): void {
    if (!this.access.can('products.read')) return;
    this.listRequest?.unsubscribe();
    this.loading = true;
    this.products = [];
    this.listRequest = this.catalog.getManagedProductsPage(this.pageIndex + 1, this.pageSize).subscribe({
      next: (page) => {
        const lastPage = Math.max(0, Math.ceil(page.totalCount / this.pageSize) - 1);
        if (this.pageIndex > lastPage) {
          this.pageIndex = lastPage;
          this.loadProducts();
          return;
        }
        this.products = page.items;
        this.totalCount = page.totalCount;
        this.loading = false;
        this.error = '';
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.loading = false;
        this.error = 'Ürünler yüklenemedi.';
        if (!wasHttpErrorHandled(error)) this.notifications.show(this.error, MessageType.Error);
        this.changeDetector.markForCheck();
      },
    });
  }

  onPage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  onProductDeleted(id: string): void {
    if (this.editingId === id) {
      this.cancelEdit();
    }

    if (this.pageIndex > 0 && this.totalCount - 1 <= this.pageIndex * this.pageSize) {
      this.pageIndex--;
    }

    this.toasts.show('Ürün silindi.', MessageType.Success);
    this.loadProducts();
  }

  onProductDeleteFailed(error: unknown): void {
    const missing = error instanceof HttpErrorResponse && error.status === 404;
    if (!wasHttpErrorHandled(error)) this.toasts.show(missing ? 'Ürün zaten silinmiş.' : 'Ürün silinemedi.',
      missing ? MessageType.Warning : MessageType.Error);
    if (missing) {
      this.loadProducts();
    }
  }

  edit(product: Product): void {
    this.editingId = product.id;
    this.form = { name: product.name, stock: product.stock, price: product.price };
    this.message = '';
    this.fieldErrors = {};
  }

  openImages(product: Product): void {
    this.dialogs.open<ProductImageDialogComponent, ProductImageDialogData>(
      ProductImageDialogComponent,
      { id: product.id, name: product.name },
      { width: '960px', ariaLabel: `${product.name} görselleri` },
    );
  }

  openQr(product: Product): void {
    this.dialogs.open(ProductQrComponent, product, { width: '360px', ariaLabel: product.name + ' QR kodu' });
  }

  cancelEdit(): void {
    this.editingId = null;
    this.form = { name: '', stock: 0, price: 0 };
    this.fieldErrors = {};
  }

  save(): void {
    if (this.saving) {
      return;
    }

    this.fieldErrors = {};
    if (!this.form.name.trim()) {
      this.fieldErrors.name = 'Ürün adı boş olamaz.';
      return;
    }

    this.saving = true;
    this.error = '';
    this.message = '';
    const request = this.editingId
      ? this.catalog.updateProduct(this.editingId, this.form)
      : this.productService.create(this.form);

    request.subscribe({
      next: () => {
        this.message = this.editingId ? 'Ürün güncellendi.' : 'Ürün oluşturuldu.';
        this.toasts.show(this.message, MessageType.Success);
        this.saving = false;
        this.cancelEdit();
        this.loadProducts();
      },
      error: (response: unknown) => {
        this.saving = false;
        this.fieldErrors = validationErrors(response, ['name', 'stock', 'price']);
        const hasFieldErrors = Object.keys(this.fieldErrors).length > 0;
        this.error = hasFieldErrors ? 'Ürün alanlarını kontrol edin.' : 'Ürün kaydedilemedi.';
        if (!wasHttpErrorHandled(response)) this.toasts.show(this.error, hasFieldErrors ? MessageType.Warning : MessageType.Error);
      },
    });
  }
}
