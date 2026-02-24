import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { OrderDto } from './order.service';

@Injectable({ providedIn: 'root' })
export class TrackService {
  private readonly api = inject(ApiService);

  trackByOrderNumber(orderNumber: string): Observable<OrderDto> {
    return this.api.get<OrderDto>(`public/track/${encodeURIComponent(orderNumber)}`);
  }
}
