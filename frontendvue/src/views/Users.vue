<template>
  <div class="container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3>Users</h3>
      <div class="d-flex gap-2">
        <button class="btn btn-success" data-bs-toggle="modal" data-bs-target="#addUserModal">Add User</button>
        <button class="btn btn-primary" @click="load">Reload</button>
      </div>
    </div>

    <table class="table table-striped table-bordered align-middle">
      <thead class="table-dark">
        <tr>
          <th scope="col">ID</th>
          <th scope="col">Username</th>
          <th scope="col">Role</th>
          <th scope="col" style="width: 320px;">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in users" :key="u.id">
          <td>{{ u.id }}</td>
          <td>{{ u.username }}</td>
          <td>{{ u.role }}</td>
          <td>
            <div class="d-flex flex-wrap gap-2">
              <button class="btn btn-sm btn-primary" @click="makeUser(u.id)">User</button>
              <button class="btn btn-sm btn-warning text-dark" @click="makeSeller(u.id)">Seller</button>
              <button class="btn btn-sm btn-info text-white" @click="makeAdmin(u.id)">Admin</button>
              <button class="btn btn-sm btn-danger" @click="deleteUser(u.id)">Delete</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="modal fade" id="addUserModal" tabindex="-1" aria-labelledby="addUserModalLabel" aria-hidden="true">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="addUserModalLabel">Add New User</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="createUser">
              <div class="mb-3">
                <label class="form-label">Username</label>
                <input v-model="newUser.username" type="text" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Password</label>
                <input v-model="newUser.password" type="password" class="form-control" required />
              </div>
              <button type="submit" class="btn btn-success w-100" :disabled="loading">
                {{ loading ? "Creating..." : "Create User" }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
  import api from "../services/api";
  import { Modal } from "bootstrap";

  export default {
    name: "Users",
    data() {
      return {
        users: [],
        newUser: { username: "", password: "" },
        loading: false
      };
    },
    methods: {
      async load() {
        try {
          const res = await api.get("/users");
          this.users = res.data;
        } catch (err) {
          console.error(err);
          alert("Failed to load users: " + (err.response?.data || err.message));
        }
      },

      async makeUser(id) {
        try {
          const res = await api.post(`/users/make-user/${id}`);
          alert(res.data);
          this.load();
        } catch (err) {
          this.showError(err, "make user");
        }
      },

      async makeSeller(id) {
        try {
          const res = await api.post(`/users/make-seller/${id}`);
          alert(res.data);
          this.load();
        } catch (err) {
          this.showError(err, "make seller");
        }
      },

      async makeAdmin(id) {
        try {
          const res = await api.post(`/users/make-admin/${id}`);
          alert(res.data);
          this.load();
        } catch (err) {
          this.showError(err, "make admin");
        }
      },

      async deleteUser(id) {
        if (!confirm("Delete user?")) return;
        try {
          await api.delete(`/users/${id}`);
          alert("User deleted");
          this.load();
        } catch (err) {
          this.showError(err, "delete user");
        }
      },

      async createUser() {
        this.loading = true;
        try {
          await api.post("/auth/register", this.newUser);
          alert("User created successfully!");
          this.newUser = { username: "", password: "" };
          this.load();

          const el = document.getElementById("addUserModal");
          const modal = Modal.getOrCreateInstance(el);
          modal.hide();
        } catch (err) {
          console.error(err);
          alert("Failed to create user: " + (err.response?.data || err.message));
        } finally {
          this.loading = false;
        }
      },

      showError(err, action) {
        if (err.response?.status === 403)
          alert("You don't have permission to " + action);
        else
          alert("Failed to " + action + ": " + (err.response?.data || err.message));
      }
    },
    mounted() {
      this.load();
    }
  };
</script>

<style scoped>
  .table {
    border-radius: 8px;
    overflow: hidden;
  }

  .btn-sm {
    font-weight: 500;
  }

  .d-flex.gap-2 > * {
    margin-right: 0;
  }
</style>
