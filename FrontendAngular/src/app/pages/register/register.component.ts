import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  username = '';
  password = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) { }

  async submit() {
    this.loading = true;
    try {
      await this.auth.register(this.username, this.password);
      alert('Registered. Please login.');
      this.router.navigate(['/login']);
    } catch (err: any) {
      alert(err?.response?.data || err?.message || 'Registration failed');
    } finally {
      this.loading = false;
    }
  }
}
