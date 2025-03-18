import {createRouter, createWebHistory} from 'vue-router';
import roteiroRoutes from '@/views/roteiro/router';
import modelosRoutes from '@/views/modelos/router';
import ApresentacaoRoutes from '@/views/apresentacao/router';
import AuthService from '@/auth/AuthService';
import UsuarioService from '@/models/usuario/services/UsuarioService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {isUnauthorized} from '@/plugins/axios';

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
  if (to.path === '/callback') {
    try {
      const oidcUser = await AuthService.handleRedirectCallback();
      const usuario = await UsuarioService.criarUsuario(oidcUser);

      const usuarioStore = useUsuarioStore();
      usuarioStore.setUsuario(usuario);
      return next('/');
    } catch (error) {
      if (isUnauthorized(error)) {
        return next('/forbidden');
      }
      console.error(error);
      return next('/error');
    }
  }

  if (to.path === '/logout') {
    const response = await AuthService.handleRedirectLogout();
    if (response && response.error) {
      console.error(response.error);
      return next('/error');
    }
    await AuthService.signOut();
    return next('/');
  }

  if (to.matched.some((record) => record.meta.requiresAuth)) {
    try {
      const user = await AuthService.getUser();
      if (!user) {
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
