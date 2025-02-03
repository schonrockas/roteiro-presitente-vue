const modelo = (): Promise<typeof import('../Modelos.vue')> =>
  import('../Modelos.vue');

export default [
  {
    path: '/modelos',
    name: 'modelos',
    component: modelo,
    meta: {requiresAuth: true},
  },
];
