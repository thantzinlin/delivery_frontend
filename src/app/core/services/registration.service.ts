import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface StoreRegistrationRequest {
  companyName: string;
  contactPerson: string;
  email: string;
  phone?: string;
  address?: string;
  businessDetails?: string;
  username: string;
  password: string;
}

export interface DeliveryServiceRegistrationRequest {
  companyName: string;
  contactPerson: string;
  email: string;
  phone?: string;
  serviceArea?: string;
  fleetInfo?: string;
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  constructor(private api: ApiService) {}

  registerStore(data: StoreRegistrationRequest): Observable<unknown> {
    return this.api.post('register/store', data);
  }

  registerDeliveryService(data: DeliveryServiceRegistrationRequest): Observable<unknown> {
    return this.api.post('register/delivery-service', data);
  }
}
