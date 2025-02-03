import {createRouter, createWebHistory} from 'vue-router';
import roteiroRoutes from '@/views/roteiro/router';
import modelosRoutes from '@/views/modelos/router';
import AuthService from '@/auth/AuthService';
import UsuarioService from '@/models/usuario/services/UsuarioService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';

const Forbidden = (): Promise<typeof import('@/auth/Forbidden.vue')> =>
  import('@/auth/Forbidden.vue');

const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...roteiroRoutes,
    ...modelosRoutes,
    {
      path: '/forbidden',
      name: 'forbidden',
      component: Forbidden,
      meta: {hideMenu: true},
    },
  ],
});

router.beforeEach(async (to, from, next) => {
  if (to.path === '/callback') {
    const oidcUser = await AuthService.handleRedirectCallback();
    const usuario = await UsuarioService.criarUsuario(oidcUser);
    if (!usuario.isComissao() && !usuario.isPlenario()) {
      next({name: 'forbidden'});
    }
    const usuarioStore = useUsuarioStore();
    usuarioStore.setUsuario(usuario);
    next('/');
  } else if (to.path === '/logout') {
    const response = await AuthService.handleRedirectLogout();
    console.log(response);
    if (response && !response.error) {
      next('/');
    } else {
      await AuthService.signOut();
    }
  } else if (to.matched.some((record) => record.meta.requiresAuth)) {
    const user = await AuthService.getUser();
    if (!user) {
      await AuthService.signIn();
    } else {
      next();
    }
  } else {
    next();
  }
});

export default router;
