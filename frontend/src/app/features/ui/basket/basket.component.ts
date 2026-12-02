import { Component } from '@angular/core';
import { BasketPanelComponent } from './basket-panel.component';

@Component({
  selector: 'app-ui-basket',
  imports: [BasketPanelComponent],
  template: '<section class="feature-page"><h2>Alışveriş sepeti</h2><app-basket-panel /></section>',
})
export class UiBasketComponent {}
