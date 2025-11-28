import { Injectable } from '@angular/core';
import axios, { AxiosInstance } from 'axios';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private api: AxiosInstance;

  constructor(private auth: AuthService) {
    this.api = axios.create({
      baseURL: 'http://localhost:5208/api'
    });

    this.api.interceptors.request.use(config => {
      const token = this.auth.getToken();
      if (token) config.headers['Authorization'] = `Bearer ${token}`;
      return config;
    });
  }

  get(url: string) { return this.api.get(url); }
  post(url: string, data?: any, cfg?: any) { return this.api.post(url, data, cfg); }
  put(url: string, data?: any) { return this.api.put(url, data); }
  delete(url: string) { return this.api.delete(url); }
}
