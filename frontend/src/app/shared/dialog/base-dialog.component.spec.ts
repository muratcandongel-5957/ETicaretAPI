import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { BaseDialogComponent } from './base-dialog.component';
import { DialogService } from './dialog.service';

describe('BaseDialogComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [MatDialogModule, BaseDialogComponent] });
  });

  it('shows supplied text and returns false when cancelled', async () => {
    const reference = TestBed.inject(DialogService).confirm({
      title: 'Ürünü sil', message: 'Kalem ürününü silmek istiyor musunuz?',
      detail: 'Bu işlem geri alınamaz.', confirmLabel: 'Sil',
    });
    await TestBed.inject(ApplicationRef).whenStable();

    const container = document.querySelector('mat-dialog-container');
    expect(container?.textContent).toContain('Kalem');
    expect(container?.textContent).toContain('Bu işlem geri alınamaz.');
    const cancelled = firstValueFrom(reference);
    const cancelButton = [...container!.querySelectorAll('button')]
      .find(button => button.textContent?.trim() === 'Vazgeç');
    (cancelButton as HTMLButtonElement).click();

    expect(await cancelled).toBe(false);
  });

  it('returns true only when the confirmation button is used', async () => {
    const reference = TestBed.inject(DialogService).confirm({
      title: 'Onay', message: 'İşlemi onaylıyor musunuz?', confirmLabel: 'Onayla',
    });
    await TestBed.inject(ApplicationRef).whenStable();

    const confirmed = firstValueFrom(reference);
    const button = [...document.querySelectorAll('mat-dialog-container button')]
      .find(element => element.textContent?.trim() === 'Onayla');
    (button as HTMLButtonElement).click();

    expect(await confirmed).toBe(true);
  });
});
