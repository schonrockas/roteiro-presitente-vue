import {createRouter, createWebHistory} from 'vue-router';
import roteiroRoutes from '@/views/roteiro/router';
import modelosRoutes from '@/views/modelos/router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...roteiroRoutes,
    ...modelosRoutes
  ]
});

export default router
