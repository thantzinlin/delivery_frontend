import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreService, OnlineStoreDto } from '../../../core/services/store.service';
import { MessageDialogService } from '../../../core/services/message-dialog.service';
import { LoadingComponent } from '../../../shared/loading/loading.component';

@Component({
  selector: 'app-pending-stores',
  standalone: true,
  imports: [CommonModule, LoadingComponent],
  templateUrl: './pending-stores.component.html',
  styleUrls: ['./pending-stores.component.css']
})
export class PendingStoresComponent implements OnInit {
  stores: OnlineStoreDto[] = [];
  loading = true;
  error = '';
  processingId: number | null = null;

  constructor(
    private storeService: StoreService,
    private messageDialog: MessageDialogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.storeService.getPendingStores(0, 50).subscribe({
      next: (data) => {
        this.stores = data?.content ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Failed to load pending stores.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  approve(store: OnlineStoreDto): void {
    if (this.processingId != null) return;
    this.processingId = store.storeId;
    this.storeService.approveStore(store.storeId).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Store approved successfully.');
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

  reject(store: OnlineStoreDto): void {
    if (this.processingId != null) return;
    const reason = prompt('Rejection reason (optional):');
    if (reason === null) return;
    this.processingId = store.storeId;
    this.storeService.rejectStore(store.storeId, reason || undefined).subscribe({
      next: () => {
        this.messageDialog.showSuccess('Store rejected.');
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
