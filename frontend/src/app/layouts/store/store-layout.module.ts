import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { IdentityCheckDirective } from '../../core/auth/identity-check.directive';
import { StoreFooterComponent } from './components/store-footer.component';
import { StoreHeaderComponent } from './components/store-header.component';
import { StoreIntroComponent } from './components/store-intro.component';
import { StoreLayoutComponent } from './store-layout.component';

@NgModule({
  declarations: [
    StoreLayoutComponent,
    StoreHeaderComponent,
    StoreIntroComponent,
    StoreFooterComponent,
  ],
  imports: [CommonModule, RouterModule, SharedModule, IdentityCheckDirective],
  exports: [StoreLayoutComponent],
})
export class StoreLayoutModule {}
