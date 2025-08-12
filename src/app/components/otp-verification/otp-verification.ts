import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CompanyService } from '../../core/services/company.service';
import { NotificationService } from '../../core/services/notification.service';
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
  
  // Use signals for reactive state management
  isLoading = signal(false);
  errors = signal<string[]>([]);
  currentStep = signal(1); // 1: OTP verification, 2: Set password
  
  companyId: number = 0;
  email: string = '';
  companyName: string = '';

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private notificationService: NotificationService,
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
      this.isLoading.set(true);
      this.errors.set([]);

      const otpData: VerifyOtpRequest = {
        companyId: this.companyId,
        otpCode: this.otpForm.value.otpCode
      };

      this.companyService.verifyOtp(otpData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          
          if (response.success) {
            this.currentStep.set(2);
            this.notificationService.showSuccess('OTP Verified', 'Now set your password');
          } else {
            const errorMsg = 'Invalid or expired OTP code';
            this.errors.set([errorMsg]);
            this.notificationService.showError('Verification Failed', errorMsg);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          
          console.error('OTP verification error:', error);
          
          let errorMessages: string[];
          if (error.error?.errors) {
            errorMessages = error.error.errors.map((e: any) => e.message);
          } else {
            errorMessages = ['Invalid or expired OTP code'];
          }
          
          this.errors.set(errorMessages);
          this.notificationService.showError('Verification Failed', errorMessages.join(', '));
        }
      });
    } else {
      this.markOtpFormTouched();
      this.notificationService.showWarning('Validation Error', 'Please enter a valid 6-digit OTP code');
    }
  }

  onSetPassword(): void {
    if (this.passwordForm.valid) {
      this.isLoading.set(true);
      this.errors.set([]);

      const passwordData: SetPasswordRequest = {
        companyId: this.companyId,
        otpCode: this.otpForm.value.otpCode,
        newPassword: this.passwordForm.value.newPassword,
        confirmPassword: this.passwordForm.value.confirmPassword
      };

      this.companyService.setPassword(passwordData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          
          if (response.success) {
            this.notificationService.showSuccess('Password Set Successfully', 'You can now login with your credentials');
            this.router.navigate(['/login'], {
              queryParams: { registered: 'true' }
            });
          } else {
            const errorMsg = 'An error occurred while setting password';
            this.errors.set([errorMsg]);
            this.notificationService.showError('Password Setup Failed', errorMsg);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          
          console.error('Set password error:', error);
          
          let errorMessages: string[];
          if (error.error?.errors) {
            errorMessages = error.error.errors.map((e: any) => e.message);
          } else {
            errorMessages = ['An error occurred while setting password'];
          }
          
          this.errors.set(errorMessages);
          this.notificationService.showError('Password Setup Failed', errorMessages.join(', '));
        }
      });
    } else {
      this.markPasswordFormTouched();
      this.notificationService.showWarning('Validation Error', 'Please fill in all required fields correctly');
    }
  }

  private markOtpFormTouched(): void {
    Object.keys(this.otpForm.controls).forEach(key => {
      const control = this.otpForm.get(key);
      control?.markAsTouched();
    });
  }

  private markPasswordFormTouched(): void {
    Object.keys(this.passwordForm.controls).forEach(key => {
      const control = this.passwordForm.get(key);
      control?.markAsTouched();
    });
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