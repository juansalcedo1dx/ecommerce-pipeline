import { createRouter, createWebHistory } from 'vue-router'
import { authGuard } from '@auth0/auth0-vue'
import ProductView from '../views/ProductView.vue'
import CustomerView from '../views/CustomerView.vue'
import OrderView from '../views/OrderView.vue'
import ProfileView from '../views/ProfileView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'products',
      component: ProductView,
    },
    {
      path: '/customers',
      name: 'customers',
      component: CustomerView,
    },
    {
      path: '/orders',
      name: 'orders',
      component: OrderView,
      beforeEnter: authGuard,
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      beforeEnter: authGuard,
    },
  ],
})

export default router