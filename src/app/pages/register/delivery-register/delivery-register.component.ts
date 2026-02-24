import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { timeout, finalize } from 'rxjs';
import { RegistrationService } from '../../../core/services/registration.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-delivery-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './delivery-register.component.html',
  styleUrls: ['./delivery-register.component.css']
})
export class DeliveryRegisterComponent {
  form!: FormGroup;
  loading = false;
  error = '';
  success = false;

  private readonly toast = inject(ToastService);

  constructor(
    private fb: FormBuilder,
    private registration: RegistrationService
  ) {
    this.form = this.fb.group({
      companyName: ['', [Validators.required, Validators.maxLength(200)]],
      contactPerson: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.maxLength(50)]],
      serviceArea: ['', [Validators.maxLength(1000)]],
      fleetInfo: ['', [Validators.maxLength(500)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.registration.registerDeliveryService(this.form.value).pipe(
      timeout(30000),
      finalize(() => (this.loading = false))
    ).subscribe({
      next: () => {
        this.success = true;
        this.toast.success('Registration submitted! Awaiting admin approval.');
      },
      error: (err) => {
        this.error = err?.message ?? err?.returnMessage ?? 'Registration failed. Check that the backend is running and try again.';
      }
    });
  }
}
