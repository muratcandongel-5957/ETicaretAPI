import { Component, inject, OnInit } from '@angular/core';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { MessageType } from '../../../core/notifications/message-type';
import { CatalogApiService, Order } from '../../../core/catalog-api.service';

@Component({
  standalone: false,
  selector: 'app-admin-order',
  templateUrl: './order.component.html',
})
export class AdminOrderComponent implements OnInit {
  private readonly catalog = inject(CatalogApiService);
  private readonly notifications = inject(AlertifyService);
  orders: Order[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.catalog.getOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.loading = false;
      },
      error: () => {
        this.error = 'Siparişler yüklenemedi.';
        this.notifications.show(this.error, MessageType.Error);
        this.loading = false;
      },
    });
  }
}
