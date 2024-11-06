<script setup lang="ts">
import {BForm, BFormSelect} from 'bootstrap-vue-next';
import {ref} from 'vue';
import {getTipoProposicaoKeyByValue, TipoProposicao} from '@/views/modelos/types';
import RoteiroProposicao from '@/views/ordemDia/RoteiroProposicao.vue';

const tipoProposicaoSelecionada = ref(null);

const opcoesTipoProposicao = [
  {value: TipoProposicao.PL, text: getTipoProposicaoKeyByValue(TipoProposicao.PL)},
  {value: TipoProposicao.PLP, text: getTipoProposicaoKeyByValue(TipoProposicao.PLP)},
  {value: TipoProposicao.PRC, text: getTipoProposicaoKeyByValue(TipoProposicao.PRC)},
  {value: TipoProposicao.MSC, text: getTipoProposicaoKeyByValue(TipoProposicao.MSC)},
  {value: TipoProposicao.REQ, text: getTipoProposicaoKeyByValue(TipoProposicao.REQ)},
  {value: TipoProposicao.PDL, text: getTipoProposicaoKeyByValue(TipoProposicao.PDL)},
  {value: TipoProposicao.MPV, text: getTipoProposicaoKeyByValue(TipoProposicao.MPV)},
  {value: TipoProposicao.PEC1, text: getTipoProposicaoKeyByValue(TipoProposicao.PEC1)},
  {value: TipoProposicao.PEC2, text: getTipoProposicaoKeyByValue(TipoProposicao.PEC2)}

]

const proposicao = ref<Proposicao>();

</script>

<template>
  <div class="mt-4">
    <h2>Cadastrar / Editar Modelos</h2>
    <div class="row mt-4">
      <div class="col-4">
        <BFormSelect v-model="tipoProposicaoSelecionada"
                     :options="opcoesTipoProposicao"></BFormSelect>
      </div>
    </div>
  </div>
  <BForm v-if="tipoProposicaoSelecionada" class="mt-4">
    <RoteiroProposicao v-model="proposicao"></RoteiroProposicao>
  </BForm>
</template>

<style scoped>

</style>