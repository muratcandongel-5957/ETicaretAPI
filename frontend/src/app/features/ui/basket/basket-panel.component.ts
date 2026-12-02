import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, merge, Observable, Subscription } from 'rxjs';
import { Basket, basketErrorMessage, BasketItem, BasketService, CheckoutReceipt } from '../../../core/basket.service';
import { ProductRealtimeService } from '../../../core/realtime/product-realtime.service';
import { ShoppingRealtimeService } from '../../../core/realtime/shopping-realtime.service';

@Component({
  selector: 'app-basket-panel',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './basket-panel.component.html',
  styleUrl: './basket-panel.component.scss',
})
export class BasketPanelComponent implements OnInit {
  private readonly service = inject(BasketService);
  private readonly realtime = inject(ShoppingRealtimeService);
  private readonly products = inject(ProductRealtimeService);
  private readonly destroyRef = inject(DestroyRef);
  private read?: Subscription;
  private refreshPending = false;

  readonly basket = signal<Basket | null>(null);
  readonly receipt = signal<CheckoutReceipt | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly continueShopping = output<void>();
  address = '';
  note = '';

  ngOnInit(): void {
    merge(this.realtime.basketChanges, this.products.changes)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.load());
    this.load();
  }

  load(): void {
    if (this.busy()) {
      this.refreshPending = true;
      return;
    }
    this.read?.unsubscribe();
    this.read = this.service.get().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: basket => {
        if (!this.basket()) this.error.set('');
        this.basket.set(basket);
      },
      error: () => this.error.set('Sepet yüklenemedi. Tekrar deneyin.'),
    });
  }

  update(item: BasketItem, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.stock) {
      this.error.set('Adedi mevcut stok aralığında girin.');
      return;
    }
    this.run(this.service.update(item.id, quantity), basket => this.basket.set(basket));
  }

  remove(item: BasketItem): void {
    this.run(this.service.remove(item.id), basket => this.basket.set(basket));
  }

  checkout(): void {
    const basket = this.basket();
    const address = this.address.trim();
    if (!basket?.id || basket.items.length === 0 || !address) return;

    this.run(this.service.checkout({
      basketId: basket.id, address, note: this.note.trim() || undefined, expectedTotal: basket.total,
    }), receipt => {
      this.receipt.set(receipt);
      this.address = '';
      this.note = '';
      this.basket.set({ id: null, items: [], total: 0 });
    });
  }

  private run<T>(request: Observable<T>, onSuccess: (value: T) => void): void {
    if (this.busy()) return;
    this.read?.unsubscribe();
    this.error.set('');
    this.busy.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef), finalize(() => {
      this.busy.set(false);
      if (this.refreshPending && !this.destroyRef.destroyed) {
        this.refreshPending = false;
        this.load();
      }
    })).subscribe({
      next: onSuccess,
      error: response => {
        this.error.set(basketErrorMessage(response, 'İşlem tamamlanamadı. Tekrar deneyin.'));
        this.refreshPending = true;
      },
    });
  }
}
