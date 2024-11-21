<script setup lang="ts">
import {ref} from 'vue';
import RoteiroProposicao from '@/views/ordemDia/RoteiroProposicao.vue';
import axios from '@/plugins/axios';
import {Proposicao} from '@/views/ordemDia/models/Proposicao';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {useCustomToast} from '@/utils/messageToast';
import TiposModelosSelect from '@/views/modelos/TiposModelosSelect.vue';
import {BTable, BTooltip} from 'bootstrap-vue-next';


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

const placeholdersInfo = ref([
  { placeholder: '${numeroProposicao}', description: 'Será substituído pelo Número da proposição' },
  { placeholder: '${anoProposicao}', description: 'Será substituído pelo Ano da proposição' },
  { placeholder: '${topico}', description: 'Será substituído pelo Situação da sessão' },
  { placeholder: '${topicoPai}', description: 'Será substituído pelo Fase da subsessão' },
  { placeholder: '${ementa}', description: 'Será substituído pela Ementa da proposição' },
  { placeholder: '${nomeAutor}', description: 'Será substituído pelo Nome do autor' },
  { placeholder: '${prefixoAutor}', description: 'Será substituído pelo Prefixo do autor' },
  { placeholder: '${nomeProposicao}', description: 'Será substituído pela nomenclatura completa da proposição.' },
]);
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
      <div class="row">
        <div class="col-4">
          <font-awesome-icon id="tooltip-icon" :icon="['fas', 'circle-question']" />
          <BTooltip show target="tooltip-icon" placement="right">
            <template #title>
              <div>
                <p>Pra que as informações das proposições sejam substituídas dinamicamente os seguintes placeholders devem ser utilizados:</p>
              </div>
            </template>
          </BTooltip>
        </div>
      </div>
      <div class="row">
        <div class="col-4">
          <BTable
            striped
            :items="placeholdersInfo"
            :fields="[
              {key: 'placeholder', label: 'Placeholder'},
              {key: 'description', label: 'Descrição'}
            ]">

          </BTable>
        </div>


      </div>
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