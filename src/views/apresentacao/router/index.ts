import EmptyLayout from '@/layouts/EmptyLayout.vue';
const Apresentacao = (): Promise<typeof import('../Apresentacao.vue')> =>
  import('../Apresentacao.vue');

export default [
  {
    path: '/apresentacao/:codRoteiroPresidente/:numberSlide?',
    name: 'apresentacaoRoteiro',
    component: Apresentacao,
    meta: {layout: EmptyLayout, requiresAuth: true}, // Defina o layout vazio
    props: (route): {codRoteiroPresidente: string; numberSlide?: string} => ({
      codRoteiroPresidente: route.params.codRoteiroPresidente,
      numberSlide: route.params.numberSlide,
    }),
  },
];
