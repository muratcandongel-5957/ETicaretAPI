import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { MessageType } from '../../../core/notifications/message-type';
import { CatalogApiService, Product, ProductSearchFilters } from '../../../core/catalog-api.service';

@Component({
  standalone: false,
  selector: 'app-ui-product',
  templateUrl: './product.component.html',
})
export class UiProductComponent implements OnInit, OnDestroy {
  private readonly catalog = inject(CatalogApiService);
  private readonly notifications = inject(AlertifyService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private listRequest?: Subscription;

  readonly pageSizeOptions = [6, 12, 24];
  products: Product[] = [];
  totalCount = 0;
  pageIndex = 0;
  pageSize = 6;
  loading = true;
  error = '';
  filters: ProductSearchFilters = { name: '', inStock: false };
  private appliedFilters: ProductSearchFilters = {};

  ngOnInit(): void {
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.listRequest?.unsubscribe();
  }

  loadProducts(): void {
    this.listRequest?.unsubscribe();
    this.loading = true;
    this.products = [];
    const searching = !!this.appliedFilters.name || this.appliedFilters.minPrice != null ||
      this.appliedFilters.maxPrice != null || !!this.appliedFilters.inStock;
    const request = searching
      ? this.catalog.searchProducts(this.pageIndex + 1, this.pageSize, this.appliedFilters)
      : this.catalog.getProductsPage(this.pageIndex + 1, this.pageSize);
    this.listRequest = request.subscribe({
      next: (page) => {
        this.products = page.items;
        this.totalCount = page.totalCount;
        this.loading = false;
        this.error = '';
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'Ürünler yüklenemedi.';
        this.notifications.show(this.error, MessageType.Error);
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  onPage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProducts();
  }

  applyFilters(): void {
    this.appliedFilters = {
      name: this.filters.name?.trim() || undefined,
      minPrice: this.filters.minPrice ?? undefined,
      maxPrice: this.filters.maxPrice ?? undefined,
      inStock: !!this.filters.inStock,
    };
    this.pageIndex = 0;
    this.loadProducts();
  }
}
