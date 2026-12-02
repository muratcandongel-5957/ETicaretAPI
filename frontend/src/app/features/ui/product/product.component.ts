import { wasHttpErrorHandled } from '../../../core/http/http-policies';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { EMPTY, finalize, Subscription, switchMap } from 'rxjs';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { MessageType } from '../../../core/notifications/message-type';
import { CatalogApiService, Product, ProductSearchFilters } from '../../../core/catalog-api.service';
import { ProductRealtimeService } from '../../../core/realtime/product-realtime.service';
import { AuthService } from '../../../core/auth/auth.service';
import { BasketService, basketErrorMessage } from '../../../core/basket.service';

@Component({
  standalone: false,
  selector: 'app-ui-product',
  templateUrl: './product.component.html',
})
export class UiProductComponent implements OnInit, OnDestroy {
  private readonly catalog = inject(CatalogApiService);
  private readonly realtime = inject(ProductRealtimeService);
  private readonly baskets = inject(BasketService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notifications = inject(AlertifyService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private listRequest?: Subscription;
  private changes?: Subscription;

  readonly pageSizeOptions = [6, 12, 24];
  readonly adding = signal<string | null>(null);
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
    this.changes = this.realtime.changes.subscribe(() => this.loadProducts());
  }

  ngOnDestroy(): void {
    this.listRequest?.unsubscribe();
    this.changes?.unsubscribe();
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
        this.error = 'Ürünler yüklenemedi.';
        if (!wasHttpErrorHandled(error)) this.notifications.show(this.error, MessageType.Error);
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

  addToBasket(product: Product): void {
    if (this.adding() || product.stock <= 0) return;
    this.adding.set(product.id);
    this.auth.restoreSession().pipe(
      switchMap(authenticated => {
        if (authenticated) return this.baskets.add(product.id);
        void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
        return EMPTY;
      }),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.adding.set(null)),
    ).subscribe({
      next: () => this.notifications.show('Ürün sepete eklendi.', MessageType.Success),
      error: error => this.notifications.show(basketErrorMessage(error, 'Ürün sepete eklenemedi.'), MessageType.Error),
    });
  }
}
