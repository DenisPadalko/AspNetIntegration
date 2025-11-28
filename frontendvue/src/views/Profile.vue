<template>
  <div class="container mt-4">
    <div class="card">
      <div class="card-body">
        <h3 class="card-title mb-3">Profile</h3>

        <div v-if="me">
          <p><strong>Username:</strong> {{ me.username }}</p>
          <p><strong>Role:</strong> {{ me.role }}</p>
        </div>

        <div class="mt-3">
          <div class="mb-3">
            <label class="form-label">New username</label>
            <input v-model="newUsername" type="text" class="form-control" placeholder="Enter new username" />
          </div>

          <div class="mb-3">
            <label class="form-label">Current password</label>
            <input v-model="currentPassword" type="password" class="form-control" placeholder="Enter current password" />
          </div>

          <div class="mb-3">
            <label class="form-label">New password</label>
            <input v-model="newPassword" type="password" class="form-control" placeholder="Enter new password" />
          </div>

          <button class="btn btn-primary" @click="update">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import api from "../services/api";
  import { getCurrentUser, logout as doLogout } from "../services/auth";

  export default {
    name: "Profile",
    data() {
      return {
        me: getCurrentUser(),
        newUsername: "",
        currentPassword: "",
        newPassword: ""
      };
    },
    async mounted() {
      try {
        const res = await api.get("/users/me");
        this.me = res.data;
      } catch {
        console.warn("Failed to load user profile");
      }
    },
    methods: {
      async update() {
        try {
          await api.put("/users/update-profile", {
            newUsername: this.newUsername || undefined,
            currentPassword: this.currentPassword || undefined,
            newPassword: this.newPassword || undefined
          });

          if (this.newPassword) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            doLogout?.();
            alert("Пароль змінено. Будь ласка, увійдіть знову.");
            this.$router.push("/login");
          } else {
            alert("Профіль оновлено!");
          }
        } catch (err) {
          console.error(err);
          alert("Update failed: " + (err.response?.data || err.message));
        }
      }
    }
  };
</script>
