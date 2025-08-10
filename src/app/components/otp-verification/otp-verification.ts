import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CompanyService } from '../../core/services/company.service';
import { Router } from '@angular/router';
import { VerifyOtpRequest } from '../../core/models/company.models';
import { SetPasswordRequest } from '../../core/models/company.models';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-otp-verification',
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './otp-verification.html',
  styleUrl: './otp-verification.css'
})
export class OtpVerification implements OnInit {
  otpForm: FormGroup;
  passwordForm: FormGroup;
  isLoading = false;
  errors: string[] = [];
  currentStep = 1; // 1: OTP verification, 2: Set password
  companyId: number = 0;
  email: string = '';
  companyName: string = '';

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private router: Router
  ) {
    this.otpForm = this.fb.group({
      otpCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    this.passwordForm = this.fb.group({
      newPassword: ['', [
        Validators.required,
        Validators.minLength(7),
        Validators.pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])(?=.*[0-9])/)
      ]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });

    // Get navigation state
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state;
    if (state) {
      this.companyId = state['companyId'];
      this.email = state['email'];
      this.companyName = state['companyName'];
    }
  }

  ngOnInit(): void {
    if (!this.companyId) {
      this.router.navigate(['/signup']);
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onVerifyOtp(): void {
    if (this.otpForm.valid) {
      this.isLoading = true;
      this.errors = [];

      const otpData: VerifyOtpRequest = {
        companyId: this.companyId,
        otpCode: this.otpForm.value.otpCode
      };

      this.companyService.verifyOtp(otpData).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            this.currentStep = 2;
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error?.errors) {
            this.errors = error.error.errors.map((e: any) => e.message);
          } else {
            this.errors = ['Invalid or expired OTP code'];
          }
        }
      });
    }
  }

  onSetPassword(): void {
    if (this.passwordForm.valid) {
      this.isLoading = true;
      this.errors = [];

      const passwordData: SetPasswordRequest = {
        companyId: this.companyId,
        otpCode: this.otpForm.value.otpCode,
        newPassword: this.passwordForm.value.newPassword,
        confirmPassword: this.passwordForm.value.confirmPassword
      };

      this.companyService.setPassword(passwordData).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            this.router.navigate(['/login'], {
              queryParams: { registered: 'true' }
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error?.errors) {
            this.errors = error.error.errors.map((e: any) => e.message);
          } else {
            this.errors = ['An error occurred while setting password'];
          }
        }
      });
    }
  }

  getOtpError(): string {
    const control = this.otpForm.get('otpCode');
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'OTP code is required';
      if (control.errors['pattern']) return 'OTP must be 6 digits';
    }
    return '';
  }

  getPasswordError(): string {
    const control = this.passwordForm.get('newPassword');
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'Password is required';
      if (control.errors['minlength']) return 'Password must be at least 7 characters';
      if (control.errors['pattern']) return 'Password must contain uppercase, number, and special character';
    }
    return '';
  }

  getConfirmPasswordError(): string {
    const control = this.passwordForm.get('confirmPassword');
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'Password confirmation is required';
    }
    if (this.passwordForm.errors?.['passwordMismatch'] && control?.touched) {
      return 'Passwords do not match';
    }
    return '';
  }

}
