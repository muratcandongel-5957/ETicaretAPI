import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pendingCount = signal(0);
  private readonly visibleState = signal(false);
  private showTimer: ReturnType<typeof setTimeout> | null = null;

  readonly pending = this.pendingCount.asReadonly();
  readonly visible = this.visibleState.asReadonly();

  start(): void {
    const count = this.pendingCount() + 1;
    this.pendingCount.set(count);

    if (count === 1) {
      this.showTimer = setTimeout(() => {
        this.showTimer = null;
        if (this.pendingCount() > 0) {
          this.visibleState.set(true);
        }
      }, 200);
    }
  }

  stop(): void {
    const count = Math.max(0, this.pendingCount() - 1);
    this.pendingCount.set(count);

    if (count === 0) {
      if (this.showTimer !== null) {
        clearTimeout(this.showTimer);
        this.showTimer = null;
      }
      this.visibleState.set(false);
    }
  }
}
