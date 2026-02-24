import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface OrderDto {
  orderId: number;
  orderNumber: string;
  storeId: number;
  storeName: string;
  deliveryCompanyId?: number;
  deliveryCompanyName?: string;
  status: string;
  pickupAddress: string;
  pickupContact?: string;
  pickupPhone?: string;
  deliveryAddress: string;
  deliveryContact?: string;
  deliveryPhone?: string;
  packageDescription?: string;
  packageWeightKg?: number;
  specialInstructions?: string;
  deliveryFee?: number;
  acceptedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  createdAt?: string;
}

export interface CreateOrderRequest {
  pickupAddress: string;
  pickupContact?: string;
  pickupPhone?: string;
  deliveryAddress: string;
  deliveryContact?: string;
  deliveryPhone?: string;
  packageDescription?: string;
  packageWeightKg?: number;
  specialInstructions?: string;
  deliveryFee?: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  constructor(private api: ApiService) {}

  createOrder(data: CreateOrderRequest): Observable<OrderDto> {
    return this.api.post<OrderDto>('orders', data);
  }

  getOrder(id: number): Observable<OrderDto> {
    return this.api.get<OrderDto>(`orders/${id}`);
  }

  getMyOrders(page = 0, size = 10): Observable<{ content: OrderDto[]; totalElements: number; totalPages: number }> {
    return this.api.get('orders/my-orders', { page, size });
  }

  getMyDeliveries(page = 0, size = 10): Observable<{ content: OrderDto[]; totalElements: number; totalPages: number }> {
    return this.api.get('orders/my-deliveries', { page, size });
  }

  getAvailableOrders(page = 0, size = 10): Observable<{ content: OrderDto[]; totalElements: number; totalPages: number }> {
    return this.api.get('orders/available', { page, size });
  }

  acceptOrder(orderId: number): Observable<OrderDto> {
    return this.api.post<OrderDto>(`orders/${orderId}/accept`, {});
  }

  updateOrderStatus(orderId: number, status: string): Observable<OrderDto> {
    return this.api.put<OrderDto>(`orders/${orderId}/status`, { status });
  }

  cancelOrder(orderId: number): Observable<OrderDto> {
    return this.api.post<OrderDto>(`orders/${orderId}/cancel`, {});
  }
}
