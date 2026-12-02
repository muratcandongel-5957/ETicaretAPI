import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AdminCustomerComponent } from './customer.component';

@NgModule({
  imports: [CommonModule],
  declarations: [AdminCustomerComponent],
  exports: [AdminCustomerComponent],
})
export class AdminCustomerModule {}
