import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FileUploadComponent } from './file-upload.component';

export interface ProductImageDialogData {
  id: string;
  name: string;
}

@Component({
  selector: 'app-product-image-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, FileUploadComponent],
  templateUrl: './product-image-dialog.component.html',
  styleUrl: './product-image-dialog.component.scss',
})
export class ProductImageDialogComponent {
  readonly product = inject<ProductImageDialogData>(MAT_DIALOG_DATA);
}
