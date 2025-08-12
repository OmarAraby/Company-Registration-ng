import { Component, OnInit } from '@angular/core';
import { CompanyService } from '../../core/services/company.service';
import { Router, RouterModule } from '@angular/router';
import { CompanyResponse } from '../../core/models/company.models';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
  
@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
  standalone: true
})
export class Home implements OnInit {

  company: CompanyResponse | null = null;
  currentTime: string = '';

  constructor(
    private companyService: CompanyService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.company = this.companyService.getCurrentCompany();
    if (!this.company) {
      this.notificationService.showWarning('Session Expired', 'Please log in to continue');
      this.router.navigate(['/login']);
      return;
    }
    
    this.notificationService.showSuccess(
      `Welcome, ${this.company.companyEnglishName}`,
      'You have successfully logged in!'
    );
    
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
  }

  updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  logout(): void {
    this.companyService.logout();
    this.notificationService.showSuccess('Logged Out', 'You have been successfully logged out');
    this.router.navigate(['/login']);
  }

  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }
}
