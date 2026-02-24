import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { OrderService, CreateOrderRequest } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-order-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './order-create.component.html',
  styleUrls: ['./order-create.component.css']
})
export class OrderCreateComponent {
  form!: FormGroup;
  loading = false;
  error = '';

  private readonly toast = inject(ToastService);

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private router: Router
  ) {
    this.form = this.fb.group({
      pickupAddress: ['', [Validators.required, Validators.maxLength(500)]],
      pickupContact: ['', [Validators.maxLength(100)]],
      pickupPhone: ['', [Validators.maxLength(50)]],
      deliveryAddress: ['', [Validators.required, Validators.maxLength(500)]],
      deliveryContact: ['', [Validators.maxLength(100)]],
      deliveryPhone: ['', [Validators.maxLength(50)]],
      packageDescription: ['', [Validators.maxLength(500)]],
      packageWeightKg: [null as number | null],
      specialInstructions: ['', [Validators.maxLength(1000)]],
      deliveryFee: [null as number | null]
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const val = this.form.value;
    const req: CreateOrderRequest = {
      pickupAddress: val.pickupAddress,
      pickupContact: val.pickupContact || undefined,
      pickupPhone: val.pickupPhone || undefined,
      deliveryAddress: val.deliveryAddress,
      deliveryContact: val.deliveryContact || undefined,
      deliveryPhone: val.deliveryPhone || undefined,
      packageDescription: val.packageDescription || undefined,
      packageWeightKg: val.packageWeightKg ?? undefined,
      specialInstructions: val.specialInstructions || undefined,
      deliveryFee: val.deliveryFee ?? undefined
    };
    this.orderService.createOrder(req).subscribe({
      next: () => {
        this.toast.success('Order created successfully.');
        this.router.navigate(['/dashboard/store/orders']);
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Failed to create order.';
        this.loading = false;
      }
    });
  }
}
