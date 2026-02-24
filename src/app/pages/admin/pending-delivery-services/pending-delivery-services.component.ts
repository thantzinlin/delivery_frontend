import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeliveryServiceService, DeliveryServiceCompanyDto } from '../../../core/services/delivery-service.service';
import { MessageDialogService } from '../../../core/services/message-dialog.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';

@Component({
  selector: 'app-pending-delivery-services',
  standalone: true,
  imports: [CommonModule, LoadingComponent],
  templateUrl: './pending-delivery-services.component.html',
  styleUrls: ['./pending-delivery-services.component.css']
})
export class PendingDeliveryServicesComponent implements OnInit {
  companies: DeliveryServiceCompanyDto[] = [];
  loading = true;
  error = '';
  processingId: number | null = null;

  constructor(
    private deliveryService: DeliveryServiceService,
    private messageDialog: MessageDialogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.deliveryService.getPendingCompanies(0, 50).subscribe({
      next: (data) => {
        this.companies = data?.content ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Failed to load pending delivery services.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  approve(company: DeliveryServiceCompanyDto): void {
    if (this.processingId != null) return;
    this.processingId = company.companyId;
    this.deliveryService.approveCompany(company.companyId).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Delivery service approved successfully.');
        this.load();
        this.processingId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.messageDialog.showApiError(err);
        this.processingId = null;
        this.cdr.detectChanges();
      }
    });
  }

  reject(company: DeliveryServiceCompanyDto): void {
    if (this.processingId != null) return;
    const reason = prompt('Rejection reason (optional):');
    if (reason === null) return;
    this.processingId = company.companyId;
    this.deliveryService.rejectCompany(company.companyId, reason || undefined).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Delivery service rejected.');
        this.load();
        this.processingId = null;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.messageDialog.showApiError(err);
        this.processingId = null;
        this.cdr.detectChanges();
      }
    });
  }
}
