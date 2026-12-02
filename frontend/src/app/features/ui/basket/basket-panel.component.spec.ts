import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY, Subject } from 'rxjs';
import { ProductRealtimeService } from '../../../core/realtime/product-realtime.service';
import { ShoppingRealtimeService } from '../../../core/realtime/shopping-realtime.service';
import { BasketPanelComponent } from './basket-panel.component';

describe('BasketPanelComponent', () => {
  it('uses the latest total and keeps the receipt when a basket event arrives during checkout', async () => {
    const basketChanges = new Subject<void>();
    TestBed.configureTestingModule({
      imports: [BasketPanelComponent],
      providers: [
        provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        { provide: ProductRealtimeService, useValue: { changes: EMPTY } },
        { provide: ShoppingRealtimeService, useValue: { basketChanges } },
      ],
    });
    const fixture = TestBed.createComponent(BasketPanelComponent);
    const requests = TestBed.inject(HttpTestingController);
    const item = { id: 'line', productId: 'product', productName: 'Kalem', unitPrice: 10, quantity: 1, stock: 4, subtotal: 10 };
    fixture.detectChanges();
    requests.expectOne('/api/basket').flush({ id: 'basket', items: [item], total: 10 });
    fixture.componentInstance.update(item, 2);
    const update = requests.expectOne('/api/basket/items/line');
    expect(update.request.method).toBe('PUT');
    expect(update.request.body.quantity).toBe(2);
    update.flush({ id: 'basket', items: [{ ...item, quantity: 2, subtotal: 20 }], total: 20 });

    fixture.componentInstance.address = 'Deneme adresi';
    fixture.componentInstance.checkout();
    const checkout = requests.expectOne('/api/basket/checkout');
    expect(checkout.request.body).toMatchObject({ basketId: 'basket', expectedTotal: 20, address: 'Deneme adresi' });
    basketChanges.next();
    requests.expectNone('/api/basket');
    checkout.flush({ orderId: 'order-123', total: 20 });
    requests.expectOne('/api/basket').flush({ id: null, items: [], total: 0 });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('order-123');
    expect(fixture.nativeElement.textContent).toContain('Sepetiniz boş.');
    requests.verify();
  });
});
