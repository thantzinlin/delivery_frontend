import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface DeliveryServiceCompanyDto {
  companyId: number;
  companyName: string;
  contactPerson: string;
  email: string;
  phone?: string;
  serviceArea?: string;
  status: string;
  userId: string;
  username?: string;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DeliveryServiceService {
  constructor(private api: ApiService) {}

  getMyCompany(): Observable<DeliveryServiceCompanyDto> {
    return this.api.get<DeliveryServiceCompanyDto>('delivery-services/me');
  }

  getPendingCompanies(page = 0, size = 10): Observable<{ content: DeliveryServiceCompanyDto[]; totalElements: number; totalPages: number }> {
    return this.api.get('admin/delivery-services/pending', { page, size });
  }

  approveCompany(id: number): Observable<DeliveryServiceCompanyDto> {
    return this.api.post<DeliveryServiceCompanyDto>(`admin/delivery-services/${id}/approve`, {});
  }

  rejectCompany(id: number, reason?: string): Observable<DeliveryServiceCompanyDto> {
    const path = reason ? `admin/delivery-services/${id}/reject?reason=${encodeURIComponent(reason)}` : `admin/delivery-services/${id}/reject`;
    return this.api.post<DeliveryServiceCompanyDto>(path, {});
  }
}
