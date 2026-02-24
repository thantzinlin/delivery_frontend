import { Injectable, signal, computed } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly messageSignal = signal<string | null>(null);
  private readonly typeSignal = signal<ToastType>('success');
  private hideTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly message = this.messageSignal.asReadonly();
  readonly type = this.typeSignal.asReadonly();
  readonly visible = computed(() => this.messageSignal() !== null);

  show(message: string, type: ToastType = 'success'): void {
    if (this.hideTimeout) clearTimeout(this.hideTimeout);
    this.messageSignal.set(message);
    this.typeSignal.set(type);
    this.hideTimeout = setTimeout(() => this.hide(), 4000);
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  hide(): void {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
    this.messageSignal.set(null);
  }
}
