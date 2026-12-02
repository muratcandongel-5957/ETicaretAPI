import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { UiProductComponent } from './product.component';
import { turkishPaginator } from '../../../shared/pagination/turkish-paginator';

@NgModule({
  declarations: [UiProductComponent],
  imports: [CommonModule, FormsModule, MatPaginatorModule],
  exports: [UiProductComponent],
  providers: [{ provide: MatPaginatorIntl, useFactory: turkishPaginator }],
})
export class UiProductModule {}
