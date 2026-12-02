import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';

@Component({
  standalone: false,
  selector: 'app-api-status',
  template: '<span class="api-status" role="status">{{ status() }}</span>',
  styles: [`
    .api-status { font-size: 0.8rem; opacity: 0.85; }
  `],
})
export class ApiStatusComponent implements OnInit {
  private readonly http = inject(HttpClient);
  readonly status = signal('API kontrol ediliyor...');

  ngOnInit(): void {
    this.http.get<{ status: string }>('/api/health').subscribe({
      next: () => this.status.set('API bağlantısı hazır'),
      error: () => this.status.set('API bağlantısı bekleniyor'),
    });
  }
}
