import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AdminOrderComponent } from './order.component';

@NgModule({
  imports: [CommonModule],
  declarations: [AdminOrderComponent],
  exports: [AdminOrderComponent],
})
export class AdminOrderModule {}
