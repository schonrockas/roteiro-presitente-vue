const Roteiro = () => import("../Roteiro.vue");
const Roteiros = () => import('../Roteiros.vue');

export default [
  {
    path: '/roteiros',
    name: 'roteiros',
    component: Roteiros
  },
  {
    path: '/:codRoteiroPresidente?',
    name: 'roteiro',
    component: Roteiro,
    props: route => ({codRoteiroPresidente: route.params.codRoteiroPresidente})
  }
]