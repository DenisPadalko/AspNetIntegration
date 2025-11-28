import { Injectable } from '@angular/core';
import axios from 'axios';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = 'http://localhost:5208/api/auth';

  async login(username: string, password: string) {
    const res = await axios.post(`${this.base}/login`, { username, password });

    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      try {
        const userRes = await axios.get('http://localhost:5208/api/users/me', {
          headers: { Authorization: `Bearer ${res.data.token}` }
        });
        localStorage.setItem('user', JSON.stringify(userRes.data));
      } catch {
        localStorage.removeItem('token');
        throw new Error('Failed to fetch user profile');
      }
    } else {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }

    return this.getCurrentUser();
  }


  async register(username: string, password: string) {
    return axios.post(`${this.base}/register`, { username, password });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  getCurrentUser() {
    try {
      const u = localStorage.getItem('user');
      if (!u || u === 'undefined' || u === 'null') return null;
      return JSON.parse(u);
    } catch {
      return null;
    }
  }


  getToken() {
    return localStorage.getItem('token');
  }
}
