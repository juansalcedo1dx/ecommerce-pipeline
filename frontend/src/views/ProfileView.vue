<script setup>
import { useAuth0 } from '@auth0/auth0-vue'

const { user, isAuthenticated, isLoading } = useAuth0()
</script>

<template>
  <section>
    <h1>Perfil</h1>

    <p v-if="isLoading">Cargando...</p>

    <div v-else-if="isAuthenticated && user">
      <p><strong>Nombre:</strong> {{ user.name }}</p>
      <p><strong>Email:</strong> {{ user.email }}</p>
      <img
        v-if="user.picture"
        :src="user.picture"
        :alt="user.name || 'avatar'"
        width="120"
      />
    </div>

    <p v-else>No has iniciado sesión.</p>
  </section>
</template>