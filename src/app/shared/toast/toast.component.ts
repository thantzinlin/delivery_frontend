import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (toast.visible()) {
      <div
        role="alert"
        class="fixed top-4 right-4 z-[9999] max-w-sm animate-in slide-in-from-top-2 rounded-xl px-4 py-3 shadow-lg"
        [class.bg-green-600]="toast.type() === 'success'"
        [class.bg-red-600]="toast.type() === 'error'"
        [class.bg-primary-600]="toast.type() === 'info'"
        [class.text-white]="true">
        <p class="text-sm font-medium">{{ toast.message() }}</p>
      </div>
    }
  `,
  styles: `
    @keyframes slide-in-from-top {
      from { transform: translateY(-100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .animate-in {
      animation: slide-in-from-top 0.3s ease-out;
    }
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
