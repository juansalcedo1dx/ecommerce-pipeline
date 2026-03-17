<template>
    <main>
      <h1>Orders</h1>
  
      <form @submit.prevent="handleSubmit">
        <div>
          <label>Customer ID</label>
          <input v-model="form.customer_id" type="text" />
        </div>
  
        <div>
          <label>Status</label>
          <input v-model="form.status" type="text" />
        </div>
  
        <div>
          <label>Total</label>
          <input v-model.number="form.total" type="number" step="0.01" />
        </div>
  
        <button type="submit">Crear order</button>
      </form>
  
      <p v-if="error">{{ error }}</p>
  
      <ul>
        <li v-for="order in orders" :key="order.order_id">
          {{ order.order_id }} - {{ order.customer_id }} - {{ order.status }} - {{ order.total }}
        </li>
      </ul>
    </main>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { getOrders, createOrder } from '../services/orderService'
  
  const orders = ref([])
  const error = ref('')
  
  const form = ref({
    customer_id: '',
    status: 'pending',
    total: 0
  })
  
  async function loadOrders() {
    try {
      error.value = ''
      orders.value = await getOrders()
    } catch (err) {
      error.value = err.message
      console.error(err)
    }
  }
  
  async function handleSubmit() {
    try {
      error.value = ''
  
      await createOrder({
        customer_id: form.value.customer_id,
        status: form.value.status,
        total: form.value.total
      })
  
      form.value = {
        customer_id: '',
        status: 'pending',
        total: 0
      }
  
      await loadOrders()
    } catch (err) {
      error.value = err.message
      console.error(err)
    }
  }
  
  onMounted(loadOrders)
  </script>
  