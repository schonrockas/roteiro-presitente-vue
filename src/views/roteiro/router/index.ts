const Roteiro = () => import("../Roteiro.vue");
const Roteiros = () => import('../Roteiros.vue');

export default [
  {
    path: '/roteiros',
    name: 'roteiros',
    component: Roteiros
  },
  {
    path: '/',
    name: 'roteiro',
    component: Roteiro
  }
]