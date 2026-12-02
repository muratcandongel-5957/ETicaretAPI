import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, merge, startWith, switchMap } from 'rxjs';
import { CatalogApiService, OrderSummary } from '../../../core/catalog-api.service';
import { ShoppingRealtimeService } from '../../../core/realtime/shopping-realtime.service';
import { DialogService } from '../../../shared/dialog/dialog.service';
import { OrderDetailComponent } from './order-detail.component';

@Component({
  standalone: false,
  selector: 'app-admin-order',
  templateUrl: './order.component.html',
  styleUrl: './order.component.scss',
})
export class AdminOrderComponent implements OnInit {
  private readonly catalog = inject(CatalogApiService);
  private readonly realtime = inject(ShoppingRealtimeService);
  private readonly destroy = inject(DestroyRef);
  private readonly dialogs = inject(DialogService);
  private readonly reload = new Subject<void>();
  readonly orders = signal<OrderSummary[]>([]);
  readonly total = signal(0);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly pageSize = 10;
  page = 1;
  search = '';
  status = '';
  private appliedSearch = '';
  private appliedStatus: boolean | undefined;

  ngOnInit(): void {
    merge(this.realtime.orderChanges, this.reload).pipe(
      startWith(undefined),
      switchMap(() => this.catalog.getOrderPage(this.page, this.pageSize, this.appliedSearch, this.appliedStatus).pipe(
        catchError(() => {
          this.error.set('Siparişler yüklenemedi.');
          this.loading.set(false);
          return EMPTY;
        }),
      )),
      takeUntilDestroyed(this.destroy),
    ).subscribe(result => {
      const lastPage = Math.max(1, Math.ceil(result.total / this.pageSize));
      if (this.page > lastPage) {
        this.move(lastPage);
        return;
      }
      this.orders.set(result.items);
      this.total.set(result.total);
      this.error.set('');
      this.loading.set(false);
    });
  }

  apply(): void {
    this.appliedSearch = this.search.trim();
    this.appliedStatus = this.status === '' ? undefined : this.status === 'completed';
    this.move(1);
  }

  move(page: number): void {
    this.page = page;
    this.loading.set(true);
    this.reload.next();
  }

  detail(order: OrderSummary): void {
    this.dialogs.open<OrderDetailComponent, string, boolean>(OrderDetailComponent, order.id, {
      width: '820px', ariaLabelledBy: 'order-detail-title',
    }).afterClosed().pipe(takeUntilDestroyed(this.destroy)).subscribe(changed => {
      if (changed) this.reload.next();
    });
  }
}
