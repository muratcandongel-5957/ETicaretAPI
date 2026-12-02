import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from '../../core/auth/auth.guard';

import { StoreLayoutComponent } from '../../layouts/store/store-layout.component';
import { StoreLayoutModule } from '../../layouts/store/store-layout.module';
import { UiHomeComponent } from './home/home.component';
import { UiHomeModule } from './home/home.module';
import { UiProductComponent } from './product/product.component';
import { UiProductModule } from './product/product.module';

const routes: Routes = [
  {
    path: '',
    component: StoreLayoutComponent,
    children: [
      { path: '', component: UiHomeComponent, pathMatch: 'full' },
      { path: 'products', component: UiProductComponent },
      { path: 'basket', canActivate: [authGuard], loadComponent: () =>
        import('./basket/basket.component').then(module => module.UiBasketComponent) },
    ],
  },
];

@NgModule({
  imports: [
    CommonModule,
    StoreLayoutModule,
    UiProductModule,
    UiHomeModule,
    RouterModule.forChild(routes),
  ],
})
export class UiModule {}
