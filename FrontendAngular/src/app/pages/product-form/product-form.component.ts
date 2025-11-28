import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-form.component.html'
})
export class ProductFormComponent implements OnInit {
  form = {
    id: null as number | null,
    name: '',
    description: '',
    price: 0,
    imageUrl: '',
    categoryId: null as number | null
  };

  categories: any[] = [];
  user: any;

  constructor(
    private api: ApiService,
    private auth: AuthService,
    public router: Router // 👈 тепер public — можна викликати у шаблоні
  ) { }

  async ngOnInit() {
    this.user = this.auth.getCurrentUser();

    const edit = sessionStorage.getItem('editProduct');
    if (edit) {
      this.form = JSON.parse(edit);
      sessionStorage.removeItem('editProduct');
    }

    try {
      const res = await this.api.get('/categories');
      this.categories = res.data;
    } catch (err) {
      console.error(err);
      alert('Failed to load categories');
    }
  }

  async submit() {
    try {
      if (!this.form.name || !this.form.price) {
        alert('Please fill in all required fields');
        return;
      }

      const payload = {
        name: this.form.name,
        description: this.form.description,
        price: Number(this.form.price),
        imageUrl: this.form.imageUrl || null,
        categoryId: this.form.categoryId || null
      };

      if (this.form.id) {
        await this.api.put(`/products/${this.form.id}`, payload);
        alert('Updated');
      } else {
        await this.api.post('/products', payload);
        alert('Created');
      }

      this.router.navigate(['/products']);
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Failed to save product';
      alert(msg);
    }
  }
}
