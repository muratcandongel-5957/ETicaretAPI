import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { AdminProductComponent } from './product.component';
import { DeleteProductDirective } from './delete-product.directive';
import { turkishPaginator } from '../../../shared/pagination/turkish-paginator';

@NgModule({
  declarations: [AdminProductComponent],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatTableModule,
    DeleteProductDirective,
  ],
  exports: [AdminProductComponent],
  providers: [{ provide: MatPaginatorIntl, useFactory: turkishPaginator }],
})
export class AdminProductModule {}
