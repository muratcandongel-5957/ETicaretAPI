import { DestroyRef, Directive, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, finalize, switchMap, take } from 'rxjs';
import { Product } from '../../../core/catalog-api.service';
import { DialogService } from '../../../shared/dialog/dialog.service';
import { ProductService } from './product.service';

@Directive({
  selector: 'button[appDeleteProduct]',
  standalone: true,
  host: {
    '(click)': 'onClick()',
    '[attr.aria-busy]': 'busy()',
  },
})
export class DeleteProductDirective {
  readonly appDeleteProduct = input.required<Product>();
  readonly productDeleted = output<string>();
  readonly productDeleteFailed = output<unknown>();

  private readonly dialog = inject(DialogService);
  private readonly products = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly busy = signal(false);

  onClick(): void {
    if (this.busy()) {
      return;
    }

    const product = this.appDeleteProduct();
    this.busy.set(true);
    this.dialog.confirm({
      title: 'Ürünü sil',
      message: `${product.name} ürününü silmek istediğinize emin misiniz?`,
      detail: 'Ürün siparişlerde kullanıldıysa sipariş-ürün bağlantıları da kaldırılır. Bu işlem geri alınamaz.',
      confirmLabel: 'Sil',
      ariaLabel: `${product.name} ürününü silme onayı`,
    }).pipe(
      take(1),
      filter((confirmed) => confirmed === true),
      switchMap(() => this.products.delete(product.id)),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: () => this.productDeleted.emit(product.id),
      error: (error: unknown) => this.productDeleteFailed.emit(error),
    });
  }
}
