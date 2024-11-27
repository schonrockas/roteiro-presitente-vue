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

const {
      campoEmApresentacao ,
      secaoAvulsaEmApresentacao,
      secaoRoteiroEmApresentacao
} = useHandleApresentacao(store.roteiroEmEdicao);


watch(() => store.roteiroEmEdicao, () => {
  key.value += 1;
});


</script>

<template>
  <div :key="key"></div>
  <div class="alc-layout">
    <div class="alc-layout__content">
      <div class="nav-scrollable-container">
        <ul class="nav flex-column">
          <li class="mt-3 text-center">
            <div class="col-sm title">
              <h5> ROTEIROS </h5>
            </div>
          </li>
          <li class="mt-3 text-center "></li>
          <li class="nav-item sub-title">
            <RouterLink to='/'>
              <button class="btn btn-link" id="botao-novo-roteiro"> Novo Roteiro </button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink to='/roteiros'>
              <button class="btn btn-link" id="botao-roteiros-salvos"> Roteiros Salvos</button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink to='/modelos'>
              <button class="btn btn-link" id="botao-modelos"> Modelos</button>
            </RouterLink>
          </li>
          <li class="mt-3 text-center ">
            <hr>
          </li>

          <li v-if="store.roteiroEmEdicao.categoriaOrgao">
            <MenuNevagacao
                :roteiro="store.roteiroEmEdicao"
                :campo-em-apresentacao="campoEmApresentacao"
                :secao-roteiro-em-apresentacao="secaoRoteiroEmApresentacao"
                :secao-avulsa-em-apresentacao="secaoAvulsaEmApresentacao"
              ></MenuNevagacao>
          </li>

          <li v-if="roteiroProposicao.isVisivel">
            <RoteiroProposicaoNavegacao :roteiroProposicao="roteiroProposicao"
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