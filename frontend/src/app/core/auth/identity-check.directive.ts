import { Directive, effect, inject, Input, TemplateRef, ViewContainerRef } from '@angular/core';
import { AuthService } from './auth.service';
@Directive({ selector: '[appIdentityCheck]', standalone: true })
export class IdentityCheckDirective {
  private readonly auth = inject(AuthService);
  private readonly template = inject(TemplateRef<unknown>);
  private readonly view = inject(ViewContainerRef);
  private mode: 'authenticated' | 'anonymous' | 'admin' = 'authenticated';
  @Input() set appIdentityCheck(value: 'authenticated' | 'anonymous' | 'admin') { this.mode = value; this.render(); }
  constructor() { effect(() => { this.auth.user(); this.render(); }); }
  private render(): void {
    const allowed = this.mode === 'admin' ? this.auth.isAdmin()
      : this.mode === 'anonymous' ? !this.auth.isAuthenticated() : this.auth.isAuthenticated();
    this.view.clear();
    if (allowed) this.view.createEmbeddedView(this.template);
  }
}
