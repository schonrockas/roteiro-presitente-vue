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
    name: 'criarRoteiro',
    component: Roteiro
  },
  {
    path: '/:codRoteiroPresidente',
    name: 'editarRoteiro',
    component: Roteiro,
    props: route => ({codRoteiroPresidente: route.params.codRoteiroPresidente})
  }
]