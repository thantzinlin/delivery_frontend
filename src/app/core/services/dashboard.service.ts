import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface DashboardStats {
  pendingStores?: number;
  pendingDeliveryServices?: number;
  totalOrders?: number;
  pendingOrders?: number;
  myOrders?: number;
  availableOrders?: number;
  myDeliveries?: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly api = inject(ApiService);

  getStats(): Observable<DashboardStats> {
    return this.api.get<DashboardStats>('dashboard/stats');
  }
}
