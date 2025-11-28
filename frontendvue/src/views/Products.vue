<template>
  <div class="container mt-4">
    <div class="mb-3">
      <input type="text"
             class="form-control"
             placeholder="Search..."
             v-model="search" />
    </div>

    <!-- 🛒 Cart -->
    <div v-if="cart.length > 0" class="mb-4 p-3 border rounded bg-light">
      <h5>Cart</h5>

      <div v-for="p in cart"
           :key="p.productId"
           class="cart-item">
        <div class="cart-name">{{ p.name }} x {{ p.quantity }}</div>
        <div class="cart-price">{{ (p.price * p.quantity).toFixed(2) }} ₴</div>
        <button class="btn btn-sm btn-outline-danger"
                @click="removeFromCart(p.productId)">
          Remove
        </button>
      </div>

      <div class="cart-total mt-3">
        <strong>Total:</strong>
        <strong>{{ cartTotal.toFixed(2) }} ₴</strong>
      </div>

      <div class="text-end mt-3">
        <button class="btn btn-primary btn-sm" @click="placeOrder">
          Place Order
        </button>
      </div>
    </div>

    <!-- 🧾 Product list -->
    <div class="row">
      <div v-for="p in filtered" :key="p.id" class="col-md-4 mb-4">
        <div class="card h-100">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">{{ p.name }}</h5>
            <h6 class="card-subtitle mb-2 text-muted">
              {{ p.price?.toFixed(2) }} ₴
            </h6>
            <p class="card-text flex-grow-1">{{ p.description }}</p>

            <div class="d-flex gap-2 mt-2">
              <button v-if="user"
                      class="btn btn-primary btn-sm"
                      @click="addToCart(p)">
                Add to Cart
              </button>

              <button v-if="user && ['Seller','Admin','SuperAdmin'].includes(user.role)"
                      class="btn btn-danger btn-sm"
                      @click="deleteProduct(p.id)">
                Delete
              </button>

              <button v-if="user && ['Seller','Admin','SuperAdmin'].includes(user.role)"
                      class="btn btn-secondary btn-sm"
                      @click="editProduct(p)">
                Edit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import api from "../services/api";
  import { getCurrentUser } from "../services/auth";

  export default {
    name: "Products",
    data() {
      return {
        products: [],
        search: "",
        cart: JSON.parse(localStorage.getItem("cart") || "[]"),
        user: getCurrentUser(),
      };
    },
    computed: {
      filtered() {
        return this.products.filter((p) =>
          p.name.toLowerCase().includes(this.search.toLowerCase())
        );
      },
      cartTotal() {
        return this.cart.reduce((sum, p) => sum + p.price * p.quantity, 0);
      },
    },
    methods: {
      async loadProducts() {
        try {
          const res = await api.get("/products");
          this.products = res.data;
        } catch (err) {
          console.error(err);
          alert("Failed to load products");
        }
      },
      addToCart(product) {
        const exists = this.cart.find((p) => p.productId === product.id);
        if (exists) {
          exists.quantity++;
        } else {
          this.cart.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
          });
        }
        localStorage.setItem("cart", JSON.stringify(this.cart));
        // alert прибрано
      },
      removeFromCart(productId) {
        this.cart = this.cart.filter((p) => p.productId !== productId);
        localStorage.setItem("cart", JSON.stringify(this.cart));
      },
      async placeOrder() {
        if (!this.user) return alert("Login first");
        if (this.cart.length === 0) return alert("Cart is empty");

        try {
          await api.post("/orders", {
            userId: this.user.id,
            orderItems: this.cart.map((p) => ({
              productId: p.productId,
              quantity: p.quantity,
            })),
          });
          alert("Order created");
          this.cart = [];
          localStorage.removeItem("cart");
        } catch (err) {
          console.error(err);
          alert("Failed to place order: " + (err.response?.data || err.message));
        }
      },
      async deleteProduct(id) {
        if (!confirm("Delete product?")) return;
        try {
          await api.delete(`/products/${id}`);
          alert("Deleted");
          this.loadProducts();
        } catch (err) {
          console.error(err);
          alert("Delete failed");
        }
      },
      editProduct(product) {
        sessionStorage.setItem("editProduct", JSON.stringify(product));
        this.$router.push("/product/new");
      },
    },
    mounted() {
      this.loadProducts();
    },
  };
</script>

<style scoped>
  .card {
    transition: transform 0.1s ease;
  }

    .card:hover {
      transform: scale(1.02);
    }

  /* --- 🧾 Cart layout --- */
  .cart-item {
    display: grid;
    grid-template-columns: 1fr 80px auto;
    align-items: center;
    gap: 12px;
  }

  .cart-name {
    font-weight: 500;
  }

  .cart-price {
    text-align: right;
    font-variant-numeric: tabular-nums;
    min-width: 80px;
  }

  .cart-total {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #ccc;
    padding-top: 6px;
  }
</style>
