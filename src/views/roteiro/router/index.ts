import { templateRef } from "@vueuse/core";
import Apresentacao from "../Apresentacao.vue";
import EmptyLayout from "@/layouts/EmptyLayout.vue";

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
  },
  {
    path: '/apresentacao/:codRoteiroPresidente/:numberSlide?',
    name: 'apresentacaoRoteiro',
    component: Apresentacao,
    meta: { layout: EmptyLayout }, // Defina o layout vazio
    props: route => ({ 
      codRoteiroPresidente: route.params.codRoteiroPresidente,
      numberSlide: route.params.numberSlide
    })
  },
]