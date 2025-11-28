<template>
  <div class="container mt-4">
    <h2>{{ isEdit ? 'Редагувати товар' : 'Додати товар' }}</h2>

    <form @submit.prevent="handleSubmit" class="mt-3">
      <div class="mb-3">
        <label class="form-label">Назва товару</label>
        <input v-model="product.name" type="text" class="form-control" required />
      </div>

      <div class="mb-3">
        <label class="form-label">Опис</label>
        <textarea v-model="product.description" class="form-control" rows="3"></textarea>
      </div>

      <div class="mb-3">
        <label class="form-label">Ціна</label>
        <input v-model.number="product.price" type="number" step="0.01" class="form-control" required />
      </div>

      <div class="mb-3">
        <label class="form-label">URL зображення</label>
        <input v-model="product.imageUrl" type="text" class="form-control" placeholder="https://example.com/image.jpg" />
      </div>

      <div class="d-flex justify-content-between">
        <button type="submit" class="btn btn-primary">
          {{ isEdit ? 'Зберегти зміни' : 'Додати товар' }}
        </button>
        <router-link to="/products" class="btn btn-secondary">Назад</router-link>
      </div>
    </form>
  </div>
</template>

<script>
  import api from "../services/api";

  export default {
    name: "ProductForm",
    data() {
      return {
        product: {
          id: null,
          name: "",
          description: "",
          price: 0,
          imageUrl: "",
        },
        isEdit: false,
      };
    },
    mounted() {
      const stored = sessionStorage.getItem("editProduct");
      if (stored) {
        const parsed = JSON.parse(stored);
        this.product = parsed;
        this.isEdit = true;
      }
    },
    methods: {
      async handleSubmit() {
        try {
          if (this.isEdit && this.product.id) {
            await api.put(`/products/${this.product.id}`, this.product);
            alert("Товар оновлено!");
          } else {
            await api.post("/products", this.product);
            alert("Товар додано!");
          }
          sessionStorage.removeItem("editProduct");
          this.$router.push("/");
        } catch (err) {
          console.error(err);
          alert("Помилка при збереженні товару");
        }
      },
    },
  };
</script>

<style scoped>
  .container {
    max-width: 600px;
  }
</style>
