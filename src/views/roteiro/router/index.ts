import Apresentacao from '../Apresentacao.vue';
import EmptyLayout from '@/layouts/EmptyLayout.vue';

const Roteiro = (): Promise<typeof import('../Roteiro.vue')> =>
  import('../Roteiro.vue');
const Roteiros = (): Promise<typeof import('../Roteiros.vue')> =>
  import('../Roteiros.vue');

export default [
  {
    path: '/roteiros',
    name: 'roteiros',
    component: Roteiros,
    meta: {requiresAuth: true},
  },
  {
    path: '/',
    name: 'criarRoteiro',
    component: Roteiro,
    meta: {requiresAuth: true},
  },
  {
    path: '/:codRoteiroPresidente',
    name: 'editarRoteiro',
    component: Roteiro,
    props: (route): {codRoteiroPresidente: string; numberSlide?: string} => ({
      codRoteiroPresidente: route.params.codRoteiroPresidente,
    }),
    meta: {requiresAuth: true},
  },
  {
    path: '/apresentacao/:codRoteiroPresidente/:numberSlide?',
    name: 'apresentacaoRoteiro',
    component: Apresentacao,
    meta: {layout: EmptyLayout}, // Defina o layout vazio
    props: (route): {codRoteiroPresidente: string; numberSlide?: string} => ({
      codRoteiroPresidente: route.params.codRoteiroPresidente,
      numberSlide: route.params.numberSlide,
    }),
  },
];
