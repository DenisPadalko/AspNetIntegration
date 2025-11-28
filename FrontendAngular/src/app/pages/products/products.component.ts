import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './products.component.html'
})
export class ProductsComponent implements OnInit {
  products: any[] = [];
  search = '';
  cart: any[] = JSON.parse(localStorage.getItem('cart') || '[]');
  user: any;

  constructor(private api: ApiService, private auth: AuthService) { }

  async ngOnInit() {
    this.user = this.auth.getCurrentUser();
    await this.loadProducts();
  }

  async loadProducts() {
    try {
      const res = await this.api.get('/products');
      this.products = res.data;
    } catch {
      alert('Failed to load products');
    }
  }

  get filtered() {
    return this.products.filter(p =>
      p.name.toLowerCase().includes(this.search.toLowerCase())
    );
  }

  addToCart(product: any) {
    const existing = this.cart.find(p => p.productId === product.id);
    if (existing) existing.quantity++;
    else this.cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  removeFromCart(productId: number) {
    this.cart = this.cart.filter(p => p.productId !== productId);
    localStorage.setItem('cart', JSON.stringify(this.cart));
  }

  get cartTotal() {
    return this.cart.reduce((sum, p) => sum + p.price * p.quantity, 0);
  }

  async placeOrder() {
    if (!this.user) return alert('Login first');
    if (this.cart.length === 0) return alert('Cart is empty');

    try {
      await this.api.post('/orders', {
        userId: this.user.id,
        orderItems: this.cart.map(p => ({ productId: p.productId, quantity: p.quantity }))
      });
      alert('Order created');
      this.cart = [];
      localStorage.removeItem('cart');
    } catch (err: any) {
      alert(err?.response?.data || err?.message || 'Failed to place order');
    }
  }

  canEdit(p: any) {
    return (
      this.user &&
      (this.user.role === 'Admin' ||
        this.user.role === 'SuperAdmin' ||
        (this.user.role === 'Seller' && p.seller === this.user.username))
    );
  }

  canDelete() {
    return this.user && ['Admin', 'SuperAdmin'].includes(this.user.role);
  }

  async deleteProduct(id: number) {
    if (!confirm('Delete product?')) return;
    await this.api.delete(`/products/${id}`);
    this.loadProducts();
  }

  editProduct(product: any) {
    sessionStorage.setItem('editProduct', JSON.stringify(product));
    location.href = '/product/new';
  }
}
