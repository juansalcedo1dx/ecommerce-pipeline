<template>
    <main>
      <h1>Productos</h1>
  
      <p v-if="error">{{ error }}</p>
  
      <ul>
        <li v-for="product in products" :key="product.product_id">
          {{ product.name }} - {{ product.price }}
        </li>
      </ul>
    </main>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { getProducts } from '../services/productService.js'
  
  const products = ref([])
  const error = ref('')
  
  async function loadProducts() {
    try {
      products.value = await getProducts()
    } catch (err) {
      error.value = err.message
      console.error(err)
    }
  }
  
  onMounted(loadProducts)
  </script>
  