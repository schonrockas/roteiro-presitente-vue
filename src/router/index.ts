import {createRouter, createWebHistory} from 'vue-router'
import roteiroRoutes from '@/views/roteiro/router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...roteiroRoutes
  ]
});

export default router
