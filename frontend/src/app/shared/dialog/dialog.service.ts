import { inject, Injectable } from '@angular/core';
import { ComponentType } from '@angular/cdk/portal';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { BaseDialogComponent, ConfirmDialogData } from './base-dialog.component';

@Injectable({ providedIn: 'root' })
export class DialogService {
  private readonly dialog = inject(MatDialog);

  open<T, D, R = unknown>(
    component: ComponentType<T>, data: D, config: Omit<MatDialogConfig<D>, 'data'> = {},
  ): MatDialogRef<T, R> {
    return this.dialog.open<T, D, R>(component, {
      width: '420px',
      maxWidth: 'calc(100vw - 32px)',
      ...config,
      data,
    });
  }

  confirm(data: ConfirmDialogData): Observable<boolean | undefined> {
    return this.open<BaseDialogComponent, ConfirmDialogData, boolean>(BaseDialogComponent, data, {
      width: '420px',
      ariaLabel: data.ariaLabel ?? data.title,
    }).afterClosed();
  }
}
