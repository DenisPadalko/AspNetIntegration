<template>
  <div class="container mt-4">
    <h3>Orders</h3>

    <table class="table table-striped mt-3">
      <thead>
        <tr>
          <th>#</th>
          <th>User</th>
          <th>Status</th>
          <th>Total Price</th>
          <th>Created</th>
          <th>Items</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="o in orders" :key="o.id">
          <td>{{ o.id }}</td>
          <td>{{ o.userName }}</td>
          <td>{{ o.status }}</td>
          <td>{{ o.totalPrice.toFixed(2) }} ₴</td>
          <td>{{ new Date(o.createdAt).toLocaleString() }}</td>
          <td>
            <ul class="mb-0">
              <li v-for="i in o.items" :key="i.productId">
                {{ i.productName }} ({{ i.quantity }} × {{ i.unitPrice.toFixed(2) }} ₴)
              </li>
            </ul>
          </td>
          <td>
            <div v-if="user && user.role === 'Seller'">
              <button class="btn btn-sm btn-success me-1"
                      @click="updateStatus(o.id, 'Confirmed')">
                Confirm
              </button>
              <button class="btn btn-sm btn-danger"
                      @click="updateStatus(o.id, 'Rejected')">
                Reject
              </button>
            </div>

            <div v-else-if="user && (user.role === 'Admin' || user.role === 'SuperAdmin')">
              <button class="btn btn-sm btn-outline-secondary"
                      @click="alertNoPermission">
                Confirm
              </button>
              <button class="btn btn-sm btn-outline-secondary"
                      @click="alertNoPermission">
                Reject
              </button>
            </div>

          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
  import api from "../services/api";
  import { getCurrentUser } from "../services/auth";

  export default {
    name: "Orders",
    data() {
      return {
        orders: [],
        user: getCurrentUser(),
      };
    },
    methods: {
      async load() {
        try {
          const res = await api.get("/orders/all");
          this.orders = res.data;
        } catch {
          try {
            const res2 = await api.get("/orders/seller");
            this.orders = res2.data;
          } catch {
            const res3 = await api.get("/orders/my");
            this.orders = res3.data;
          }
        }
      },

      async updateStatus(id, status) {
        try {
          await api.post(`/orders/update/${id}`, status, {
            headers: { "Content-Type": "application/json" },
          });
          alert(`Order ${id} updated to ${status}`);
          this.load();
        } catch (err) {
          console.error(err);
          alert("Failed to update status: " + (err.response?.data || err.message));
        }
      },

      alertNoPermission() {
        alert("Змінювати можуть тільки користувачі з роллю Seller");
      },
    },
    mounted() {
      this.load();
    },
  };
</script>
