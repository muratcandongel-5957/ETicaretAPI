import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from './core/auth/auth.service';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly auth = inject(AuthService);
  ngOnInit(): void { this.auth.restoreSession().subscribe(); }
}
