import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService, OrderDto } from '../../../core/services/order.service';
import { MessageDialogService } from '../../../core/services/message-dialog.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';

@Component({
  selector: 'app-available-orders',
  standalone: true,
  imports: [CommonModule, LoadingComponent],
  templateUrl: './available-orders.component.html',
  styleUrls: ['./available-orders.component.css']
})
export class AvailableOrdersComponent implements OnInit {
  orders: OrderDto[] = [];
  loading = true;
  error = '';
  acceptingId: number | null = null;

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
    this.orderService.getAvailableOrders(0, 50).subscribe({
      next: (data) => {
        this.orders = data?.content ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Failed to load available orders.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  accept(order: OrderDto): void {
    if (this.acceptingId != null) return;
    this.acceptingId = order.orderId;
    this.orderService.acceptOrder(order.orderId).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Order accepted. View it in My Deliveries.');
        this.load();
        this.acceptingId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.messageDialog.showApiError(err);
        this.acceptingId = null;
        this.cdr.detectChanges();
      }
    });
  }
}
