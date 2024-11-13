<script setup lang="ts">
import {ref} from 'vue';
import RoteiroProposicao from '@/views/ordemDia/RoteiroProposicao.vue';
import axios from '@/plugins/axios';
import {Proposicao} from '@/views/ordemDia/models/Proposicao';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {useCustomToast} from '@/utils/messageToast';
import TiposModelosSelect from '@/views/modelos/TiposModelosSelect.vue';


const proposicao = ref<Proposicao>(null);
const processando = ref(false);

const msg = useCustomToast();

const tipoProposicaoSelecionada = ref<SelectOption>();

const obterModeloRoteiro = async (value) => {
  try {
    processando.value = true;
    const {data} = await axios.get<Proposicao>(`/v1/modelo/orgao/180/tipoProposicao/${tipoProposicaoSelecionada.value}`);
    proposicao.value = data;
  } catch (e){
    msg.showError("Erro ao tentar obter modelo.")
  } finally {
    processando.value = false;
  }
}

const salvarModelo = async () => {
  try {
    processando.value = true;
    await axios.post(`/v1/modelo/orgao/180/tipoProposicao/${tipoProposicaoSelecionada.value}`,
          proposicao.value.roteiro);
    msg.showSuccess("Modelo salvo com sucesso.");
  } catch (e){
    msg.showError("Erro ao tentar salvar modelo.")
  } finally {
    processando.value = false;
  }
}
</script>

<template>
  <div class="row overflow-y-auto menu-items">
    <div class="mt-4">
      <h2>Cadastrar / Editar Modelos</h2>
      <div class="row mt-4">
        <div class="col-4">
          <TiposModelosSelect
            v-model="tipoProposicaoSelecionada"
            @change="obterModeloRoteiro"
          />
        </div>
      </div>
    </div>
    <div v-if="processando" class="d-flex justify-content-center mt-4" >
      <BSpinner variant="success" />
    </div>
    <div v-if="proposicao && !processando" class="mt-4">
      <RoteiroProposicao v-model="proposicao" />
      <div class="button-container ml-4">
        <button class="btn btn-primary" @click="salvarModelo">Save</button>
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