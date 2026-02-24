import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TrackService } from '../../core/services/track.service';
import { OrderDto } from '../../core/services/order.service';

@Component({
  selector: 'app-track',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './track.component.html',
  styleUrls: ['./track.component.css'],
})
export class TrackComponent {
  form!: FormGroup;
  order: OrderDto | null = null;
  loading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private trackService: TrackService
  ) {
    this.form = this.fb.group({
      orderNumber: ['', [Validators.required, Validators.minLength(5)]],
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.order = null;
    const orderNumber = this.form.value.orderNumber.trim();
    this.trackService.trackByOrderNumber(orderNumber).subscribe({
      next: (o) => {
        this.order = o;
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Order not found. Please check the order number.';
        this.loading = false;
      },
    });
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDING: 'Awaiting pickup',
      ACCEPTED: 'Accepted by delivery partner',
      PICKED_UP: 'Picked up',
      IN_TRANSIT: 'In transit',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
    };
    return labels[status] ?? status;
  }

  statusSteps(): { key: string; label: string; done: boolean; current: boolean }[] {
    const sequence = ['PENDING', 'ACCEPTED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'];
    const idx = sequence.indexOf(this.order?.status ?? '');
    return sequence.map((key, i) => ({
      key,
      label: this.statusLabel(key),
      done: idx >= 0 && i < idx,
      current: i === idx,
    }));
  }
}
