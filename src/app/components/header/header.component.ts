import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/transaction.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  currentRole: UserRole = 'viewer';
  isDarkMode: boolean = false;

  constructor(private authService: AuthService) {
    this.authService.currentUserRole$.subscribe(role => {
      this.currentRole = role;
    });
    
    // Check for saved dark mode preference
    this.isDarkMode = localStorage.getItem('darkMode') === 'true';
    this.updateTheme();
  }

  onRoleChange(role: UserRole): void {
    this.authService.setRole(role);
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('darkMode', this.isDarkMode.toString());
    this.updateTheme();
  }

  private updateTheme(): void {
    document.documentElement.classList.toggle('dark', this.isDarkMode);
  }
}
