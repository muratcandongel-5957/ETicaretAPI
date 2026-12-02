import { wasHttpErrorHandled } from '../../../core/http/http-policies';
import { Component, inject, OnInit } from '@angular/core';
import { AlertifyService } from '../../../core/notifications/alertify.service';
import { MessageType } from '../../../core/notifications/message-type';
import { CatalogApiService, Customer } from '../../../core/catalog-api.service';

@Component({
  standalone: false,
  selector: 'app-admin-customer',
  templateUrl: './customer.component.html',
})
export class AdminCustomerComponent implements OnInit {
  private readonly catalog = inject(CatalogApiService);
  private readonly notifications = inject(AlertifyService);
  customers: Customer[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.catalog.getCustomers().subscribe({
      next: (customers) => {
        this.customers = customers;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.error = 'Müşteriler yüklenemedi.';
        if (!wasHttpErrorHandled(error)) this.notifications.show(this.error, MessageType.Error);
        this.loading = false;
      },
    });
  }
}
