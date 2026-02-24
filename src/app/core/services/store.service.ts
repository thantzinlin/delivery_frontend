import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface OnlineStoreDto {
  storeId: number;
  companyName: string;
  contactPerson: string;
  email: string;
  phone?: string;
  address?: string;
  status: string;
  userId: string;
  username?: string;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  constructor(private api: ApiService) {}

  getMyStore(): Observable<OnlineStoreDto> {
    return this.api.get<OnlineStoreDto>('stores/me');
  }

  getPendingStores(page = 0, size = 10): Observable<{ content: OnlineStoreDto[]; totalElements: number; totalPages: number }> {
    return this.api.get('admin/stores/pending', { page, size });
  }

  approveStore(id: number): Observable<OnlineStoreDto> {
    return this.api.post<OnlineStoreDto>(`admin/stores/${id}/approve`, {});
  }

  rejectStore(id: number, reason?: string): Observable<OnlineStoreDto> {
    const path = reason ? `admin/stores/${id}/reject?reason=${encodeURIComponent(reason)}` : `admin/stores/${id}/reject`;
    return this.api.post<OnlineStoreDto>(path, {});
  }
}
