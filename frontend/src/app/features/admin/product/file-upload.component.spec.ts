import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ToastrNotificationService } from '../../../core/notifications/toastr-notification.service';
import { FileUploadComponent } from './file-upload.component';

describe('FileUploadComponent', () => {
  it('loads saved images and uploads selected files for its product', () => {
    TestBed.configureTestingModule({
      imports: [FileUploadComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        { provide: ToastrNotificationService, useValue: { show: () => {} } },
      ],
    });
    const fixture = TestBed.createComponent(FileUploadComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('productId', 'product-id');
    fixture.detectChanges();
    requests.expectOne('/api/products/images/product-id').flush([{
      id: 'existing-id', fileName: 'existing.png', path: 'product-id',
      fileType: 'ProductImage', url: '/api/products/images/product-id/existing.png',
      sizeBytes: 64, contentType: 'image/png', createdDate: '2026-11-23T12:00:00Z',
    }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('existing-id');
    expect(fixture.nativeElement.textContent).toContain('ProductImage');

    const file = new File(['\x89PNG\r\n'], 'sample.png', { type: 'image/png' });
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    let dropPrevented = false;
    fixture.componentInstance.dropFiles({
      preventDefault: () => { dropPrevented = true; },
      dataTransfer: { files: [file] },
    } as unknown as DragEvent);
    expect(dropPrevented).toBe(true);
    fixture.componentInstance.upload(input);
    const upload = requests.expectOne('/api/products/images/product-id');
    expect(upload.request.method).toBe('POST');
    expect((upload.request.body as FormData).get('files')).toEqual(file);
    upload.flush([{
      id: 'saved-id', fileName: 'saved.png', path: 'product-id',
      fileType: 'ProductImage', url: '/api/products/images/product-id/saved.png',
      sizeBytes: file.size, contentType: 'image/png', createdDate: '2026-11-23T12:01:00Z',
    }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img')?.getAttribute('src'))
      .toBe('/api/products/images/product-id/saved.png');
    expect(fixture.nativeElement.textContent).toContain('saved-id');
    expect(fixture.nativeElement.textContent).toContain('product-id/saved.png');
    expect(fixture.componentInstance.uploading).toBe(false);
    requests.verify();
  });
});
