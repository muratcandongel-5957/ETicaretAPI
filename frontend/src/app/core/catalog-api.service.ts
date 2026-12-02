import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService } from './http/http-client.service';

export interface Product {
  id: string;
  name: string;
  stock: number;
  price: number;
  createdDate: string;
  updatedDate: string | null;
}

export interface Customer {
  id: string;
  name: string;
  createdDate: string;
  updatedDate: string | null;
}

export interface Order {
  id: string;
  customerId: string;
  description: string;
  address: string;
  productIds: string[];
  createdDate: string;
  updatedDate: string | null;
  basketId?: string | null;
  lines?: OrderLine[];
  total?: number | null;
  completedAt?: string | null;
  customerName?: string | null;
  productNames?: string[];
}

export interface OrderSummary {
  id: string;
  customerName: string;
  createdDate: string;
  completedAt: string | null;
  itemCount: number;
  total: number | null;
}

export interface OrderLine {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface ProductInput {
  name: string;
  stock: number;
  price: number;
}

export interface ProductPage {
  items: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface ProductSearchFilters {
  name?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly client = inject(HttpClientService);

  getProducts(): Observable<Product[]> {
    return this.client.get<Product[]>({ controller: 'products' });
  }

  getProductsPage(page: number, pageSize: number): Observable<ProductPage> {
    return this.client.get<ProductPage>({
      controller: 'products',
      action: 'paged',
      params: { page, pageSize },
    });
  }

  getManagedProductsPage(page: number, pageSize: number): Observable<ProductPage> {
    return this.client.get<ProductPage>({ controller: 'products', action: 'manage/paged', params: { page, pageSize } });
  }

  searchProducts(page: number, pageSize: number, filters: ProductSearchFilters): Observable<ProductPage> {
    const params: Record<string, string | number | boolean> = { page, pageSize };
    if (filters.name) params['name'] = filters.name;
    if (filters.minPrice != null) params['minPrice'] = filters.minPrice;
    if (filters.maxPrice != null) params['maxPrice'] = filters.maxPrice;
    if (filters.inStock) params['inStock'] = true;
    return this.client.get<ProductPage>({
      controller: 'products',
      action: 'search',
      params,
    });
  }

  getProduct(id: string): Observable<Product> {
    return this.client.get<Product>({ controller: 'products' }, id);
  }

  updateProduct(id: string, input: ProductInput): Observable<Product> {
    return this.client.put<Product, ProductInput>({ controller: 'products' }, id, input);
  }

  getCustomers(): Observable<Customer[]> {
    return this.client.get<Customer[]>({ controller: 'customers' });
  }

  getCustomer(id: string): Observable<Customer> {
    return this.client.get<Customer>({ controller: 'customers' }, id);
  }

  getOrders(): Observable<Order[]> {
    return this.client.get<Order[]>({ controller: 'orders' });
  }

  getOrder(id: string): Observable<Order> {
    return this.client.get<Order>({ controller: 'orders' }, id);
  }

  getOrderPage(page: number, pageSize: number, search: string, completed?: boolean) {
    const params: Record<string, string | boolean | number> = { page, pageSize };
    if (search) params['search'] = search;
    if (completed !== undefined) params['completed'] = completed;
    return this.client.get<{ items: OrderSummary[]; total: number }>({ controller: 'orders', action: 'paged', params });
  }

  completeOrder(id: string) {
    return this.client.post<{ id: string; completedAt: string }, object>({ controller: 'orders', action: id + '/complete' }, {});
  }
}
