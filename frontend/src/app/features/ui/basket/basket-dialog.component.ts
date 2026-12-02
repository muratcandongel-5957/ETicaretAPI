import { Component, inject } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { BasketPanelComponent } from './basket-panel.component';

@Component({
  selector: 'app-basket-dialog',
  imports: [MatDialogModule, MatButtonModule, BasketPanelComponent],
  template: `
    <h2 mat-dialog-title id="basket-dialog-title">Alışveriş sepeti</h2>
    <mat-dialog-content><app-basket-panel (continueShopping)="dialog.close()" /></mat-dialog-content>
    <mat-dialog-actions align="end"><button mat-button mat-dialog-close>Kapat</button></mat-dialog-actions>
  `,
})
export class BasketDialogComponent {
  protected readonly dialog = inject(MatDialogRef<BasketDialogComponent>);
}
