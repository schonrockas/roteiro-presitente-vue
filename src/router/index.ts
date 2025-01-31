import {createRouter, createWebHistory} from 'vue-router';
import roteiroRoutes from '@/views/roteiro/router';
import modelosRoutes from '@/views/modelos/router';
import AuthService from '@/auth/AuthService';
// import UsuarioService from '@/models/usuario/services/UsuarioService';

const Callback = (): Promise<typeof import('@/auth/Callback.vue')> =>
  import('@/auth/Callback.vue');

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...roteiroRoutes,
    ...modelosRoutes,
    {
      path: '/callback',
      name: 'callback',
      component: Callback,
    },
  ],
});

router.beforeEach(async (to, from, next) => {
  if (to.path === '/callback') {
    await AuthService.handleRedirectCallback();
    next();
  } else {
    const user = await AuthService.getUser();
    if (!user) {
      await AuthService.signIn();
    } else {
      next();
    }
  }
});

export default router;
