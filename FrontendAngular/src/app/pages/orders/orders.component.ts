import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.component.html'
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];
  user: any;

  constructor(private api: ApiService, private auth: AuthService) { }

  async ngOnInit() {
    this.user = this.auth.getCurrentUser();
    await this.loadOrders();
  }

  async loadOrders() {
    try {
      const res = await this.api.get(
        this.user?.role === 'Seller'
          ? '/orders/seller'
          : (this.user && ['Admin', 'SuperAdmin'].includes(this.user.role))
            ? '/orders/all'
            : '/orders/my'
      );
      this.orders = res.data;
    } catch {
      alert('Failed to load orders');
    }
  }

  async changeStatus(orderId: number, status: string) {
    if (!this.user) return;
    if (['Admin', 'SuperAdmin'].includes(this.user.role)) {
      alert('Змінювати можуть тільки користувачі з роллю Seller');
      return;
    }
    try {
      await this.api.post(`/orders/update/${orderId}`, JSON.stringify(status), {
        headers: { 'Content-Type': 'application/json' }
      });
      this.loadOrders();
    } catch {
      alert('Failed to update order');
    }
  }

  updateStatus(orderId: number, status: string) {
    return this.changeStatus(orderId, status);
  }
}
