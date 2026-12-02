import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { switchMap, EMPTY, finalize } from 'rxjs';
import { CatalogApiService, Order } from '../../../core/catalog-api.service';
import { AccessService } from '../../../core/auth/access.service';
import { DialogService } from '../../../shared/dialog/dialog.service';

@Component({
  selector: 'app-order-detail',
  imports: [MatDialogModule, CurrencyPipe, DatePipe],
  templateUrl: './order-detail.component.html',
  styleUrl: './order-detail.component.scss',
})
export class OrderDetailComponent {
  private readonly catalog = inject(CatalogApiService);
  private readonly dialogs = inject(DialogService);
  private readonly destroy = inject(DestroyRef);
  private readonly orderId = inject<string>(MAT_DIALOG_DATA);
  protected readonly dialog = inject(MatDialogRef<OrderDetailComponent, boolean>);
  protected readonly access = inject(AccessService);
  protected readonly order = signal<Order | null>(null);
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected changed = false;

  constructor() {
    this.catalog.getOrder(this.orderId).pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: order => this.order.set(order),
      error: () => this.error.set('Sipariş detayı yüklenemedi.'),
    });
  }

  complete(): void {
    if (this.busy() || this.order()?.completedAt) return;
    this.error.set('');
    this.busy.set(true);
    this.dialogs.confirm({ title: 'Siparişi tamamla', message: 'Sipariş tamamlandı olarak işaretlenecek.',
      confirmLabel: 'Tamamla' }).pipe(
      switchMap(confirmed => confirmed ? this.catalog.completeOrder(this.orderId) : EMPTY),
      takeUntilDestroyed(this.destroy),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: result => {
        this.changed = true;
        this.order.update(order => order ? { ...order, completedAt: result.completedAt } : null);
      },
      error: () => this.error.set('Sipariş tamamlanamadı. Tekrar deneyin.'),
    });
  }
}
