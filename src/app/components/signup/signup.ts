import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CompanyService } from '../../core/services/company.service';
import { Router, RouterModule } from '@angular/router';
import { CompanySignUpRequest } from '../../core/models/company.models';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css']
})
export class Signup {
  signupForm: FormGroup;
  isLoading = false;
  errors: string[] = [];
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private companyService: CompanyService,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.signupForm = this.fb.group({
      companyArabicName: ['', [Validators.required, Validators.maxLength(255)]],
      companyEnglishName: ['', [Validators.required, Validators.maxLength(255)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
      phoneNumber: ['', [Validators.pattern(/^\+?[1-9]\d{1,12}$/)]],
      websiteUrl: ['', [Validators.pattern(/^https?:\/\/.+/)]],
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.notificationService.showError('Invalid File', 'Please select a valid image file (JPG, JPEG, PNG)');
        return;
      }

      // Validate file size (15MB)
      if (file.size > 15 * 1024 * 1024) {
        this.notificationService.showError('File Too Large', 'File size must not exceed 15MB');
        return;
      }

      this.selectedFile = file;
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit(): void {
    if (this.signupForm.valid) {
      this.isLoading = true;
      this.errors = [];

      const signUpData: CompanySignUpRequest = {
        ...this.signupForm.value,
        logo: this.selectedFile
      };

      this.companyService.signUp(signUpData).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success && response.data) {
            this.notificationService.showSuccess('Success', 'Account created successfully! Please verify your email.');
            // Navigate to OTP verification with company data
            this.router.navigate(['/verify-otp'], {
              state: { 
                companyId: response.data.id,
                email: response.data.email,
                companyName: response.data.companyEnglishName
              }
            });
          }
        },
        error: (error) => {
          this.isLoading = false;
          if (error.error?.errors) {
            const errorMessages = error.error.errors.map((e: any) => e.message);
            this.notificationService.showError('Registration Failed', errorMessages.join(', '));
          } else {
            this.notificationService.showError('Error', 'An unexpected error occurred. Please try again.');
          }
        }
      });
    } else {
      this.markFormGroupTouched();
      this.notificationService.showWarning('Validation Error', 'Please fill in all required fields correctly');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.signupForm.controls).forEach(key => {
      const control = this.signupForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.signupForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'This field is required';
      if (control.errors['email']) return 'Please enter a valid email';
      if (control.errors['maxlength']) return 'Exceeded maximum length';
      if (control.errors['pattern']) {
        if (fieldName === 'phoneNumber') return 'Please enter a valid phone number';
        if (fieldName === 'websiteUrl') return 'Please enter a valid URL starting with http:// or https://';
      }
    }
    return '';
  }
}
