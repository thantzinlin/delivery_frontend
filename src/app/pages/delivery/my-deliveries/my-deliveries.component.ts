import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService, OrderDto } from '../../../core/services/order.service';
import { MessageDialogService } from '../../../core/services/message-dialog.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';

@Component({
  selector: 'app-my-deliveries',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingComponent],
  templateUrl: './my-deliveries.component.html',
  styleUrls: ['./my-deliveries.component.css']
})
export class MyDeliveriesComponent implements OnInit {
  orders: OrderDto[] = [];
  loading = true;
  error = '';
  updatingId: number | null = null;

  constructor(
    private orderService: OrderService,
    private messageDialog: MessageDialogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.orderService.getMyDeliveries(0, 50).subscribe({
      next: (data) => {
        this.orders = data?.content ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Failed to load deliveries.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  updateStatus(order: OrderDto, newStatus: string): void {
    if (this.updatingId != null) return;
    const next = this.getNextStatus(order.status);
    if (next !== newStatus) return;
    this.updatingId = order.orderId;
    this.orderService.updateOrderStatus(order.orderId, newStatus).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Status updated.');
        this.load();
        this.updatingId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.messageDialog.showApiError(err);
        this.updatingId = null;
        this.cdr.detectChanges();
      }
    });
  }

  getNextStatus(current: string): string | null {
    const map: Record<string, string> = {
      ACCEPTED: 'PICKED_UP',
      PICKED_UP: 'IN_TRANSIT',
      IN_TRANSIT: 'DELIVERED'
    };
    return map[current] ?? null;
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      ACCEPTED: 'bg-blue-100 text-blue-800',
      PICKED_UP: 'bg-purple-100 text-purple-800',
      IN_TRANSIT: 'bg-indigo-100 text-indigo-800',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-gray-100 text-gray-800'
    };
    return map[status] ?? 'bg-gray-100 text-gray-800';
  }
}
