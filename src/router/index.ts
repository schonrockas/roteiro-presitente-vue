import {createRouter, createWebHistory} from 'vue-router';
import roteiroRoutes from '@/views/roteiro/router';
import modelosRoutes from '@/views/modelos/router';
import ApresentacaoRoutes from '@/views/apresentacao/router';
import AuthService from '@/auth/AuthService';
import UsuarioService from '@/models/usuario/services/UsuarioService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {isUnauthorized} from '@/plugins/axios';
import {useLocalStorage} from '@vueuse/core';

const Forbidden = (): Promise<typeof import('@/auth/Forbidden.vue')> =>
  import('@/auth/Forbidden.vue');

const Error = (): Promise<typeof import('@/components/Error.vue')> =>
  import('@/components/Error.vue');

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...roteiroRoutes,
    ...modelosRoutes,
    ...ApresentacaoRoutes,
    {
      path: '/forbidden',
      name: 'forbidden',
      component: Forbidden,
      meta: {hideMenu: true},
    },
    {
      path: '/error',
      name: 'error',
      component: Error,
      meta: {hideMenu: true},
    },
  ],
});

router.beforeEach(async (to, from, next) => {
  const usuarioStore = useUsuarioStore();

  if (to.path === '/callback') {
    try {
      const oidcUser = await AuthService.handleRedirectCallback();
      if (oidcUser) {
        const usuario = await UsuarioService.criarUsuario(oidcUser);

        usuarioStore.setUsuario(usuario);
        const nextPath = useLocalStorage('nextPath', '/').value;
        return next(nextPath);
      }
    } catch (error) {
      if (isUnauthorized(error)) {
        return next('/forbidden');
      }
      console.error(error);
      AuthService.signIn();
    }
  }

  if (to.path === '/logout') {
    await AuthService.handleRedirectLogout();
    usuarioStore.logout();
    return next('/');
  }

  if (to.matched.some((record) => record.meta.requiresAuth)) {
    try {
      const user = await AuthService.getUser();
      if (!user) {
        if (to.fullPath !== '/') {
          useLocalStorage('nextPath', to.fullPath);
        }
        AuthService.signIn();
      }
    } catch (error) {
      if (isUnauthorized(error)) {
        return next('/forbidden');
      }
      console.error(error);
      return next('/error');
    }
  }

  return next();
});

export default router;
