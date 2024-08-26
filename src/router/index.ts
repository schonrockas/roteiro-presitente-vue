import {createRouter, createWebHistory} from 'vue-router'
import roteiroRoutes from '@/views/roteiro/router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...roteiroRoutes
  ]
});

export default router
