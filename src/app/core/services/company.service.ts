// src/app/services/company.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { CompanyResponse, CompanySignUpRequest, LoginRequest, SetPasswordRequest, VerifyOtpRequest } from '../models/company.models';
import { APIResult } from '../models/api-models';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private readonly API_URL = `${environment.apiUrl}/company`;
  private currentCompanySubject = new BehaviorSubject<CompanyResponse | null>(null);
  public currentCompany$ = this.currentCompanySubject.asObservable();

  constructor(private http: HttpClient) {
    // Check if user is already logged in
    const savedCompany = localStorage.getItem('currentCompany');
    if (savedCompany) {
      this.currentCompanySubject.next(JSON.parse(savedCompany));
    }
  }

  signUp(signUpData: CompanySignUpRequest): Observable<APIResult<CompanyResponse>> {
    const formData = new FormData();
    formData.append('companyArabicName', signUpData.companyArabicName);
    formData.append('companyEnglishName', signUpData.companyEnglishName);
    formData.append('email', signUpData.email);
    
    if (signUpData.phoneNumber) {
      formData.append('phoneNumber', signUpData.phoneNumber);
    }
    if (signUpData.websiteUrl) {
      formData.append('websiteUrl', signUpData.websiteUrl);
    }
    if (signUpData.logo) {
      formData.append('logo', signUpData.logo);
    }

    return this.http.post<APIResult<CompanyResponse>>(`${this.API_URL}/signup`, formData);
  }

  verifyOtp(otpData: VerifyOtpRequest): Observable<APIResult<string>> {
    return this.http.post<APIResult<string>>(`${this.API_URL}/verify-otp`, otpData);
  }

  setPassword(passwordData: SetPasswordRequest): Observable<APIResult<string>> {
    return this.http.post<APIResult<string>>(`${this.API_URL}/set-password`, passwordData);
  }

  login(loginData: LoginRequest): Observable<APIResult<CompanyResponse>> {
    return this.http.post<APIResult<CompanyResponse>>(`${this.API_URL}/login`, loginData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            // Ensure logoPath is a full URL if it exists
            // if (response.data.logoPath && !response.data.logoPath.startsWith('http')) {
            //   response.data.logoPath = `${environment.apiUrl}/${response.data.logoPath}`;
            // }
            localStorage.setItem('currentCompany', JSON.stringify(response.data));
            this.currentCompanySubject.next(response.data);
          }
        })
      );
  }

  getCompanyById(id: number): Observable<APIResult<CompanyResponse>> {
    return this.http.get<APIResult<CompanyResponse>>(`${this.API_URL}/${id}`);
  }

  logout(): void {
    localStorage.removeItem('currentCompany');
    this.currentCompanySubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.currentCompanySubject.value !== null;
  }

  getCurrentCompany(): CompanyResponse | null {
    const company = this.currentCompanySubject.value;
    if (company && company.logoPath && !company.logoPath.startsWith('http')) {
      company.logoPath = `${environment.apiUrl}/${company.logoPath}`;
    }
    return company;
  }

  isAuthenticated(): boolean {
    return this.currentCompanySubject.value !== null;
  }
}