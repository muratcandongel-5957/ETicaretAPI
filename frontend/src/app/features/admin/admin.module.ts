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

const loadAccess = () => import('./access/access-management.component').then(m => m.AccessManagementComponent);

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent },
      { path: 'orders', component: AdminOrderComponent, data: { permissions: ['orders.read'] } },
      { path: 'products', component: AdminProductComponent, data: { permissions: ['products.read', 'products.create'] } },
      { path: 'customers', component: AdminCustomerComponent, data: { permissions: ['customers.read'] } },
      { path: 'roles', loadComponent: loadAccess, data: { permissions: ['admin'], section: 'roles' } },
      { path: 'permissions', loadComponent: loadAccess, data: { permissions: ['admin'], section: 'permissions' } },
      { path: 'users', loadComponent: loadAccess, data: { permissions: ['admin'], section: 'users' } },
      { path: 'stock', loadComponent: () => import('./stock/stock.component').then(m => m.StockComponent),
        data: { permissions: ['products.stock'] } },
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
