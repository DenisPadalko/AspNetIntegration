import { Routes } from '@angular/router';
import { ProductsComponent } from './pages/products/products.component';
import { ProductFormComponent } from './pages/product-form/product-form.component';
import { OrdersComponent } from './pages/orders/orders.component';
import { UsersComponent } from './pages/users/users.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: ProductsComponent },
  { path: 'product/new', component: ProductFormComponent, canActivate: [authGuard], data: { roles: ['Seller', 'Admin', 'SuperAdmin'] } },
  { path: 'orders', component: OrdersComponent, canActivate: [authGuard] },
  { path: 'users', component: UsersComponent, canActivate: [authGuard], data: { roles: ['Admin', 'SuperAdmin'] } },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: '**', redirectTo: '' }
];
