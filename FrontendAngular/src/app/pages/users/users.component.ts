import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  loading = false;
  newUser = { username: '', password: '' };

  constructor(private api: ApiService) { }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    const res = await this.api.get('/users');
    this.users = res.data;
  }

  async createUser() {
    if (!this.newUser.username || !this.newUser.password) return alert('Fill in all fields');
    this.loading = true;
    try {
      await this.api.post('/auth/register', this.newUser);
      this.newUser = { username: '', password: '' };
      await this.load();
      alert('User created');
    } catch (err: any) {
      alert(err?.response?.data || err?.message || 'Failed');
    } finally {
      this.loading = false;
    }
  }

  async changeRole(id: number, role: 'User' | 'Seller' | 'Admin') {
    try {
      let endpoint = '';
      if (role === 'User') endpoint = `/users/make-user/${id}`;
      else if (role === 'Seller') endpoint = `/users/make-seller/${id}`;
      else endpoint = `/users/make-admin/${id}`;
      await this.api.post(endpoint, {});
      await this.load();
    } catch {
      alert('Failed to change role');
    }
  }

  async deleteUser(id: number) {
    if (!confirm('Delete user?')) return;
    await this.api.delete(`/users/${id}`);
    this.load();
  }
}
