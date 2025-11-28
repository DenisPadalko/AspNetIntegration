import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) { }

  async submit() {
    this.loading = true;
    try {
      await this.auth.login(this.username, this.password);
      this.router.navigate(['/']);
    } catch (err: any) {
      alert(err?.response?.data || err?.message || 'Login failed');
    } finally {
      this.loading = false;
    }
  }
}
