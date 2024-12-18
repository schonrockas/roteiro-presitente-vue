<script setup lang="ts">
import {ref, watch} from 'vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import MenuNevagacao from '@/components/MenuNavegacao.vue';
import {useModeloStore} from '@/stores/useModeloStore';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';

const store = useRoteiroStore();
const {roteiroProposicao} = useModeloStore();
const key = ref(0);

const {secaoRoteiroEmApresentacao} = useHandleApresentacao(
  store.roteiroEmEdicao
);

watch(
  () => store.roteiroEmEdicao,
  () => {
    key.value += 1;
  },
  {deep: true}
);
</script>

<template>
  <div :key="key" />
  <div class="alc-layout">
    <div class="alc-layout__content">
      <div class="nav-scrollable-container">
        <ul class="nav flex-column">
          <li class="mt-3 text-center">
            <div class="col-sm title">
              <h5>ROTEIROS</h5>
            </div>
          </li>
          <li class="mt-3 text-center" />
          <li class="nav-item sub-title">
            <RouterLink to="/">
              <button
                id="botao-novo-roteiro"
                class="btn btn-link"
              >
                Novo Roteiro
              </button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink to="/roteiros">
              <button
                id="botao-roteiros-salvos"
                class="btn btn-link"
              >
                Roteiros Salvos
              </button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink to="/modelos">
              <button
                id="botao-modelos"
                class="btn btn-link"
              >
                Modelos
              </button>
            </RouterLink>
          </li>
          <li class="mt-3 text-center">
            <hr />
          </li>

          <li v-if="store.roteiroEmEdicao.codOrgao">
            <MenuNevagacao
              :roteiro-presidente="store.roteiroEmEdicao"
              :secao-roteiro-em-apresentacao="secaoRoteiroEmApresentacao"
            />
          </li>

          <li v-if="roteiroProposicao.isVisivel">
            <RoteiroProposicaoNavegacao
              v-model="roteiroProposicao"
              :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
            />
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
ul {
  padding-left: 1rem;
}
</style>
