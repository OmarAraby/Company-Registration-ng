import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanyService } from '../../core/services/company.service';
import { Router } from '@angular/router';
import { LoginRequest } from '../../core/models/company.models';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm: FormGroup;
  isLoading = false;
  errors: string[] = [];

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errors = [];

      const loginData: LoginRequest = this.loginForm.value;

      this.companyService.login(loginData).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success && response.data) {
            this.router.navigate(['/home']);
          } else {
            this.errors = ['Invalid email or password'];
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.status === 401) {
            this.errors = ['Invalid email or password'];
          } else if (error.error?.errors) {
            this.errors = error.error.errors.map((e: any) => e.message);
          } else {
            this.errors = ['An error occurred. Please try again.'];
          }
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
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
