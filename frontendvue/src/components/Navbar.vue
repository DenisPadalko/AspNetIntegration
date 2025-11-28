<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
    <div class="container-fluid">
      <a class="navbar-brand" @click.prevent="$router.push('/')">Shop</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="nav" class="collapse navbar-collapse">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item">
            <a class="nav-link" @click.prevent="$router.push('/')">Products</a>
          </li>

          <li class="nav-item"
              v-if="user && (user.role === 'Seller' || user.role === 'Admin' || user.role === 'SuperAdmin')">
            <a class="nav-link" @click.prevent="$router.push('/orders')">Orders</a>
          </li>

          <li class="nav-item"
              v-if="user && (user.role === 'Admin' || user.role === 'SuperAdmin')">
            <a class="nav-link" @click.prevent="$router.push('/users')">Users</a>
          </li>

          <li class="nav-item"
              v-if="user && (user.role === 'Seller' || user.role === 'Admin' || user.role === 'SuperAdmin')">
            <a class="nav-link" @click.prevent="$router.push('/product/new')">Add product</a>
          </li>
        </ul>

        <ul class="navbar-nav ms-auto">
          <li class="nav-item" v-if="!user">
            <a class="nav-link" @click.prevent="$router.push('/login')">Login</a>
          </li>
          <li class="nav-item" v-if="!user">
            <a class="btn btn-outline-light ms-2" @click.prevent="$router.push('/register')">Sign up</a>
          </li>

          <li class="nav-item dropdown" v-if="user">
            <a class="nav-link dropdown-toggle"
               href="#"
               data-bs-toggle="dropdown">
              {{ user.username }} ({{ user.role }})
            </a>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <a class="dropdown-item" @click.prevent="$router.push('/profile')">Profile</a>
              </li>
              <li><hr class="dropdown-divider"></li>
              <li>
                <a class="dropdown-item" @click="$emit('logout')">Logout</a>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<script>
  import { getCurrentUser } from '../services/auth';

  export default {
    props: ['user'],
    created() {
      if (!this.user) {
        this.$emit('update:user', getCurrentUser());
      }
    }
  };
</script>
