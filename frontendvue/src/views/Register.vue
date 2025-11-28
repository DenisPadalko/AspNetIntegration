<template>
  <div class="container" style="max-width: 480px;">
    <div class="card mt-5">
      <div class="card-body">
        <h4>Register</h4>
        <form @submit.prevent="submit">
          <input class="form-control mb-2" v-model="username" placeholder="Username" required />
          <input class="form-control mb-3" type="password" v-model="password" placeholder="Password" required />
          <button class="btn btn-primary" :disabled="loading">Register</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { register } from '../services/auth';
export default {
  data() { return { username: '', password: '', loading: false }; },
  methods: {
    async submit() {
      try {
        this.loading = true;
        await register(this.username, this.password);
        alert('Registered. Please login.');
        this.$router.push('/login');
      } catch (err) {
        alert(err?.response?.data || err?.message || 'Registration failed');
      } finally { this.loading = false; }
    }
  }
};
</script>
