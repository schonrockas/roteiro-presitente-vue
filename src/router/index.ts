import { createRouter, createWebHistory } from 'vue-router'
import homeRoutes from '@/views/home/router';
import roteiroRoutes from '@/views/roteiro/router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...homeRoutes,
    ...roteiroRoutes
  ]
});

export default router
