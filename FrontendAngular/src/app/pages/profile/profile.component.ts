import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html'
})
export class ProfileComponent {
  newUsername = '';
  currentPassword = '';
  newPassword = '';
  user = this.auth.getCurrentUser();
  me = this.user;

  constructor(private api: ApiService, private auth: AuthService, private router: Router) { }

  async update() {
    try {
      await this.api.put('/users/update-profile', {
        newUsername: this.newUsername || undefined,
        currentPassword: this.currentPassword || undefined,
        newPassword: this.newPassword || undefined
      });
      alert('Profile updated. Please log in again.');
      this.auth.logout();
      this.router.navigate(['/login']);
    } catch (err: any) {
      alert(err?.response?.data || 'Update failed');
    }
  }
}
