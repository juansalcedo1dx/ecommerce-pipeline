<script setup>
import { useAuth0 } from '@auth0/auth0-vue'

const {
  loginWithRedirect,
  logout,
  user,
  isAuthenticated,
  isLoading,
  getAccessTokenSilently,
} = useAuth0()

const handleLogin = async () => {
  try {
    await loginWithRedirect()
  } catch (error) {
    console.error('login error', error)
  }
}

const handleLogout = async () => {
  try {
    await logout({
      logoutParams: { returnTo: window.location.origin },
    })
  } catch (error) {
    console.error('logout error', error)
  }
}

const callProtectedApi = async () => {
  try {
    const token = await getAccessTokenSilently()

    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/private`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const data = await response.json()
    console.log('protected api response', data)
  } catch (error) {
    console.error('protected api error', error)
  }
}
</script>

<template>
  <div>
    <nav style="display: flex; gap: 12px; margin-bottom: 16px">
      <RouterLink to="/">Productos</RouterLink>
      <RouterLink to="/customers">Clientes</RouterLink>
      <RouterLink to="/orders">Órdenes</RouterLink>
      <RouterLink to="/profile">Perfil</RouterLink>
    </nav>

    <div style="display: flex; gap: 12px; margin-bottom: 16px">
      <button v-if="!isAuthenticated" @click="handleLogin">
        Iniciar sesión
      </button>

      <button v-if="isAuthenticated" @click="handleLogout">
        Cerrar sesión
      </button>

      <button v-if="isAuthenticated" @click="callProtectedApi">
        Probar API privada
      </button>
    </div>

    <p v-if="isLoading">Verificando sesión...</p>
    <p v-else-if="isAuthenticated">Sesión iniciada como {{ user?.name }}</p>
    <p v-else>Sesión no iniciada</p>

    <RouterView />
  </div>
</template>