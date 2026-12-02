import { Injectable } from '@angular/core';
import { hubEvents } from './hub-events';

@Injectable({ providedIn: 'root' })
export class ProductRealtimeService {
  readonly changes = hubEvents('/hubs/products', 'ProductChanged');
}
