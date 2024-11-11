<script setup lang="ts">
import {BFormSelect} from 'bootstrap-vue-next';
import {onMounted, ref} from 'vue';
import {getTipoProposicaoKeyByValue, TipoProposicao} from '@/views/modelos/types';
import RoteiroProposicao from '@/views/ordemDia/RoteiroProposicao.vue';
import axios from '@/plugins/axios';
import {Proposicao} from '@/views/ordemDia/models/Proposicao';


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

onMounted(async () => {
  const {data} = await axios.get<Proposicao>('/v1/modelo/orgao/180/tipoProposicao/0');
  proposicao.value = data;
});
</script>

<template>
  <div class="row overflow-y-auto menu-items">
    <div class="mt-4">
      <h2>Cadastrar / Editar Modelos</h2>
      <div class="row mt-4">
        <div class="col-4">
          <BFormSelect v-model="tipoProposicaoSelecionada"
                       :options="opcoesTipoProposicao"></BFormSelect>
        </div>
      </div>
    </div>
    <div v-if="tipoProposicaoSelecionada" class="mt-4">
      <RoteiroProposicao v-model="proposicao" />
      <div class="button-container ml-4">
        <button class="btn btn-primary">Save</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.button-container {
  display: flex;
  justify-content: left;
  position: absolute;
  bottom: 10px;
  width: 100%;
}
</style>