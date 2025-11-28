import { createRouter, createWebHistory } from 'vue-router';
import Products from '../views/Products.vue';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import Profile from '../views/Profile.vue';
import Orders from '../views/Orders.vue';
import Users from '../views/Users.vue';
import ProductForm from '../views/ProductForm.vue';
import { getCurrentUser } from '../services/auth';

const routes = [
  { path: '/', name: 'Home', component: Products },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/profile', name: 'Profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/orders', name: 'Orders', component: Orders, meta: { requiresAuth: true } },
  { path: '/users', name: 'Users', component: Users, meta: { requiresAdmin: true } },
  { path: '/product/new', name: 'ProductNew', component: ProductForm, meta: { requiresSeller: true } },
  { path: '/product/edit/:id', name: 'ProductEdit', component: ProductForm, meta: { requiresSeller: true } }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  const user = getCurrentUser();
  if (to.meta?.requiresAuth && !user) return { name: 'Login' };
  if (to.meta?.requiresAdmin && !(user && (user.role === 'Admin' || user.role === 'SuperAdmin'))) return { name: 'Home' };
  if (to.meta?.requiresSeller && !(user && (user.role === 'Seller' || user.role === 'Admin' || user.role === 'SuperAdmin'))) return { name: 'Home' };
  return true;
});

export default router;
