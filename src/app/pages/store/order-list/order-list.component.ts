import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService, OrderDto } from '../../../core/services/order.service';
import { MessageDialogService } from '../../../core/services/message-dialog.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingComponent],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent implements OnInit {
  orders: OrderDto[] = [];
  loading = true;
  error = '';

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
    this.orderService.getMyOrders(0, 50).subscribe({
      next: (data) => {
        this.orders = data?.content ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Failed to load orders.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelOrder(order: OrderDto): void {
    if (order.status !== 'PENDING') return;
    if (!confirm('Cancel this order?')) return;
    this.orderService.cancelOrder(order.orderId).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Order cancelled.');
        this.load();
      },
      error: (err) => this.messageDialog.showApiError(err)
    });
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
