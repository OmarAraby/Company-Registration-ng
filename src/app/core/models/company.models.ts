  export interface CompanySignUpRequest {
    companyArabicName: string;
    companyEnglishName: string;
    email: string;
    phoneNumber?: string;
    websiteUrl?: string;
    logo?: File;
  }
  
  export interface CompanyResponse {
    id: number;
    companyArabicName: string;
    companyEnglishName: string;
    email: string;
    phoneNumber?: string;
    websiteUrl?: string;
    logoPath?: string;
    isEmailVerified: boolean;
    createdAt: Date;
  }
  
  export interface LoginRequest {
    email: string;
    password: string;
  }
  
  export interface VerifyOtpRequest {
    companyId: number;
    otpCode: string;
  }
  
  export interface SetPasswordRequest {
    companyId: number;
    otpCode: string;
    newPassword: string;
    confirmPassword: string;
  }
  