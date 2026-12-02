import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AdminLayoutComponent } from '../../layouts/admin/admin-layout.component';
import { AdminLayoutModule } from '../../layouts/admin/admin-layout.module';
import { AdminCustomerComponent } from './customer/customer.component';
import { AdminCustomerModule } from './customer/customer.module';
import { AdminDashboardComponent } from './dashboard/dashboard.component';
import { AdminDashboardModule } from './dashboard/dashboard.module';
import { AdminOrderComponent } from './order/order.component';
import { AdminOrderModule } from './order/order.module';
import { AdminProductComponent } from './product/product.component';
import { AdminProductModule } from './product/product.module';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'orders', component: AdminOrderComponent },
      { path: 'products', component: AdminProductComponent },
      { path: 'customers', component: AdminCustomerComponent },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    AdminLayoutModule,
    AdminOrderModule,
    AdminProductModule,
    AdminCustomerModule,
    AdminDashboardModule,
    RouterModule.forChild(routes),
  ],
})
export class AdminModule {}
