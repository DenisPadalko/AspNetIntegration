<template>
  <div class="container" style="max-width: 480px;">
    <div class="card mt-5">
      <div class="card-body">
        <h4>Login</h4>
        <form @submit.prevent="submit">
          <input class="form-control mb-2" v-model="username" placeholder="Username" required />
          <input class="form-control mb-3" type="password" v-model="password" placeholder="Password" required />
          <button class="btn btn-primary" :disabled="loading">Login</button>
          <button class="btn btn-link" @click.prevent="$router.push('/register')">Register</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { login } from '../services/auth';
export default {
  data() { return { username: '', password: '', loading: false }; },
  methods: {
    async submit() {
      try {
        this.loading = true;
        const user = await login(this.username, this.password);
        this.$root.user = user;
        this.$router.push('/');
      } catch (err) {
        alert(err?.response?.data || err?.message || 'Login failed');
      } finally { this.loading = false; }
    }
  }
};
</script>
