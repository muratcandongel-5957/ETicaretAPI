import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminOrderComponent } from './order.component';

@NgModule({
  imports: [CommonModule, FormsModule],
  declarations: [AdminOrderComponent],
  exports: [AdminOrderComponent],
})
export class AdminOrderModule {}
