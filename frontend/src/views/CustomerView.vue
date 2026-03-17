<template>
    <main>
      <h1>Customers</h1>
  
      <form @submit.prevent="handleSubmit">
        <div>
          <label>Nombre</label>
          <input v-model="form.name" type="text" />
        </div>
  
        <div>
          <label>Email</label>
          <input v-model="form.email" type="email" />
        </div>
  
        <div>
          <label>Teléfono</label>
          <input v-model="form.phone" type="text" />
        </div>
  
        <button type="submit">Crear customer</button>
      </form>
  
      <p v-if="error">{{ error }}</p>
  
      <ul>
        <li v-for="customer in customers" :key="customer.customer_id">
          {{ customer.name }} - {{ customer.email }} - {{ customer.phone || 'Sin teléfono' }}
        </li>
      </ul>
    </main>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { getCustomers, createCustomer } from '../services/customerService'
  
  const customers = ref([])
  const error = ref('')
  
  const form = ref({
    name: '',
    email: '',
    phone: ''
  })
  
  async function loadCustomers() {
    try {
      error.value = ''
      customers.value = await getCustomers()
    } catch (err) {
      error.value = err.message
      console.error(err)
    }
  }
  
  async function handleSubmit() {
    try {
      error.value = ''
  
      await createCustomer({
        name: form.value.name,
        email: form.value.email,
        phone: form.value.phone || null
      })
  
      form.value = {
        name: '',
        email: '',
        phone: ''
      }
  
      await loadCustomers()
    } catch (err) {
      error.value = err.message
      console.error(err)
    }
  }
  
  onMounted(loadCustomers)
  </script>
  