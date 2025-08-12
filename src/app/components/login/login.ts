import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyService } from '../../core/services/company.service';
import { Router } from '@angular/router';
import { LoginRequest } from '../../core/models/company.models';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm: FormGroup;
  
  // Use signals for reactive state management
  isLoading = signal(false);
  errors = signal<string[]>([]);
  errorNotification = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      // Update signals - this will automatically trigger change detection
      this.isLoading.set(true);
      this.errors.set([]);
      this.errorNotification.set(null);
  
      const loginData: LoginRequest = this.loginForm.value;
  
      this.companyService.login(loginData).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          
          if (response.success && response.data) {
            this.notificationService.showSuccess('Login Successful', 'Welcome back!');
            this.router.navigate(['/home']);
          } else {
            const errorMsg = 'Invalid email or password';
            this.errors.set([errorMsg]);
            this.errorNotification.set(errorMsg);
            this.notificationService.showError('Login Failed', errorMsg);
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          
          console.error('Login error:', error);
          
          let errorMessages: string[];
          let errorNotificationMsg: string;
          
          if (error.status === 400 || error.status === 401) {
            errorMessages = ['Invalid email or password'];
            errorNotificationMsg = 'Invalid email or password';
          } else if (error.error?.errors) {
            errorMessages = error.error.errors.map((e: any) => e.message);
            errorNotificationMsg = errorMessages.join(', ');
          } else {
            errorMessages = ['An error occurred. Please try again.'];
            errorNotificationMsg = 'An error occurred. Please try again.';
          }
          
          this.errors.set(errorMessages);
          this.errorNotification.set(errorNotificationMsg);
          this.notificationService.showError('Login Failed', errorNotificationMsg);
        }
      });
    } else {
      this.markFormGroupTouched();
      this.notificationService.showWarning('Validation Error', 'Please fill in all required fields');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.loginForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return `${fieldName} is required`;
      if (control.errors['email']) return 'Invalid email format';
    }
    return '';
  }
}