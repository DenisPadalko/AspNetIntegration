<template>
  <div>
    <Navbar :user="user" @logout="onLogout" />
    <main class="container mt-4">
      <router-view />
    </main>
  </div>
</template>

<script>
  import Navbar from './components/Navbar.vue';
  import { getCurrentUser, logout as doLogout } from './services/auth';

  export default {
    components: { Navbar },
    data() { return { user: getCurrentUser() }; },
    methods: {
      onLogout() {
        doLogout();
        this.user = null;
        this.$router.push('/login');
      }
    },
    created() {
      this.user = getCurrentUser();
    }
  };
</script>
