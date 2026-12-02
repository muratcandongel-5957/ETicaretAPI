import { wasHttpErrorHandled } from '../../../core/http/http-policies';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse, HttpEventType } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, Input, OnChanges, OnDestroy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subscription } from 'rxjs';
import { MessageType } from '../../../core/notifications/message-type';
import { ToastrNotificationService } from '../../../core/notifications/toastr-notification.service';
import { ProductImage, ProductImageService } from './product-image.service';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatProgressBarModule],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.scss',
})
export class FileUploadComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) productId = '';

  private readonly imagesService = inject(ProductImageService);
  private readonly toasts = inject(ToastrNotificationService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly dateFormatter = new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short', timeStyle: 'short',
  });
  private listRequest?: Subscription;
  private uploadRequest?: Subscription;

  images: ProductImage[] = [];
  selectedFiles: File[] = [];
  loading = false;
  uploading = false;
  dragging = false;
  progress = 0;
  error = '';

  formatDate(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : this.dateFormatter.format(date);
  }

  ngOnChanges(): void {
    this.listRequest?.unsubscribe();
    this.uploadRequest?.unsubscribe();
    this.selectedFiles = [];
    this.images = [];
    this.progress = 0;
    this.uploading = false;
    this.dragging = false;
    this.error = '';
    if (!this.productId) return;
    this.loadImages();
  }

  ngOnDestroy(): void {
    this.listRequest?.unsubscribe();
    this.uploadRequest?.unsubscribe();
  }

  selectFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.setSelectedFiles(Array.from(input.files ?? []));
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.uploading) this.dragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
  }

  dropFiles(event: DragEvent): void {
    event.preventDefault();
    this.dragging = false;
    if (this.uploading) return;
    this.setSelectedFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  private setSelectedFiles(files: File[]): void {
    this.selectedFiles = files;
    this.error = '';
    if (this.selectedFiles.length > 5) {
      this.error = 'Bir defada en fazla 5 görsel seçin.';
    } else if (this.selectedFiles.some(file => file.size === 0 || file.size > 5 * 1024 * 1024)) {
      this.error = 'Her görsel 1 bayt ile 5 MB arasında olmalıdır.';
    } else if (this.selectedFiles.some(file =>
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      !/\.(jpe?g|png|webp)$/i.test(file.name))) {
      this.error = 'Yalnızca JPEG, PNG veya WebP görselleri seçin.';
    }
  }

  upload(input: HTMLInputElement): void {
    if (this.uploading || this.error || !this.selectedFiles.length) return;
    this.uploading = true;
    this.progress = 0;
    this.uploadRequest = this.imagesService.upload(this.productId, this.selectedFiles).subscribe({
      next: event => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.progress = Math.round(100 * event.loaded / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.images = [...(event.body ?? []), ...this.images];
          this.selectedFiles = [];
          input.value = '';
          this.uploading = false;
          this.progress = 100;
          this.toasts.show('Görseller yüklendi.', MessageType.Success);
        }
        this.changeDetector.markForCheck();
      },
      error: (response: HttpErrorResponse) => {
        this.uploading = false;
        this.error = response.error?.message ??
          (response.status === 413 ? 'Görsel boyutu sınırı aşıldı.' : 'Görseller yüklenemedi.');
        if (!wasHttpErrorHandled(response)) this.toasts.show(this.error, MessageType.Error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadImages(): void {
    this.loading = true;
    this.listRequest = this.imagesService.list(this.productId).subscribe({
      next: images => {
        this.images = images;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (error: unknown) => {
        this.error = 'Ürün görselleri yüklenemedi.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
