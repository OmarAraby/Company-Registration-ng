import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CompanyService } from '../services/company.service';

export const authGuard: CanActivateFn = (route, state) => {
  const companyService = inject(CompanyService);
  const router = inject(Router);

  if (companyService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
  return false;
};