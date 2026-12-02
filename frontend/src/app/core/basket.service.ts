import { HttpContext, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { HttpClientService } from './http/http-client.service';
import { SKIP_GLOBAL_ERROR } from './http/http-policies';

export interface BasketItem {
  id: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  stock: number;
  subtotal: number;
}

export interface Basket {
  id: string | null;
  items: BasketItem[];
  total: number;
}

export interface CheckoutInput {
  basketId: string;
  address: string;
  note?: string;
  expectedTotal: number;
}

export interface CheckoutReceipt {
  orderId: string;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class BasketService {
  private readonly client = inject(HttpClientService);

  get() { return this.client.get<Basket>(this.endpoint()); }

  add(productId: string) {
    return this.client.post<Basket, { productId: string; quantity: number }>(this.endpoint('items'), { productId, quantity: 1 });
  }

  update(itemId: string, quantity: number) {
    return this.client.put<Basket, { quantity: number }>(this.endpoint('items'), itemId, { quantity });
  }

  remove(itemId: string) {
    return this.client.delete<Basket>(this.endpoint('items'), itemId);
  }

  checkout(input: CheckoutInput) {
    return this.client.post<CheckoutReceipt, CheckoutInput>(this.endpoint('checkout'), input);
  }

  private endpoint(action?: string) {
    return { controller: 'basket', action, context: new HttpContext().set(SKIP_GLOBAL_ERROR, true) };
  }
}

export function basketErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse && (error.status === 404 || error.status === 409) &&
      typeof error.error?.title === 'string') return error.error.title;
  return fallback;
}
