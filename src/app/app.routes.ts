import { Routes } from '@angular/router';
import { Signup } from './components/signup/signup';
import { Login } from './components/login/login';
import { OtpVerification } from './components/otp-verification/otp-verification';
import { Home } from './components/home/home';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'signup', component: Signup },
    { path: 'login', component: Login },
    { path: 'verify-otp', component: OtpVerification },
    { path: 'home', component: Home, canActivate: [authGuard] },
    { path: '**', redirectTo: '/login' }
  ];