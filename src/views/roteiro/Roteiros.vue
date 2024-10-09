<script setup lang="ts">
import { ref } from 'vue';
import VueDatePicker from '@vuepic/vue-datepicker';
import { BTable, TableFieldRaw, useModalController, useToast } from "bootstrap-vue-next";
import { useRouter } from "vue-router";
import { useCustomToast } from '../../utils/messageToast';
import roteiroService from './service/roteiroService';

const dataSelecionada = ref<Date | null>(null);
const roteiros = ref<RoteiroItemGrid[]>([]);
const router = useRouter();
const { showSuccess, showError} = useCustomToast();

const camposTabela: Exclude<TableFieldRaw<RoteiroItemGrid>, string>[] = [
  { key: 'datRoteiro', label: 'Data', sortable: true },
  { key: 'apelidoRoteiro', label: 'Apelido', sortable: false },
  { key: 'codReuniao', label: 'Código Reunião', sortable: false },
  { key: 'codOrgao', label: 'Código Órgão', sortable: false },
  { key: 'tipoCancelamento', label: 'Tipo de Finalização', sortable: false },
  { key: 'acao', label: 'Ação', sortable: false }
];

const {confirm} = useModalController();
const buscandoDados = ref(false);
const textoBuscaApelido = ref<string>('');
async function buscarDados() {
  if (dataSelecionada.value === null && !textoBuscaApelido.value) {
    showError('Nenhum parâmetro selecionado!');
    return;
  }

  try {
    buscandoDados.value = true;
    const dataParam = dataSelecionada.value ? dataSelecionada.value.toISOString() : '';
    roteiros.value = await roteiroService.getRoteirosSalvos(dataParam, textoBuscaApelido.value) as RoteiroItemGrid[];;
  } catch (error) {
    showError('Erro ao buscar roteiros!');
    console.error("Erro ao buscar dados:", error);
  } finally {
    buscandoDados.value = false;
  }
}

const voltar = () => {
  router.push('/');
}

const duplicarRoteiro = async (codRoteiroPresidente: number) => {
  try {
    await roteiroService.duplicarRoteiro(codRoteiroPresidente);
    showSuccess("Roteiro duplicado com sucesso!");
    buscarDados();
  } catch (error) {
    showError("Erro ao duplicar roteiro!");
    console.error("Erro ao duplicar:", error);
  }
}

const abrirRoteiro = async (codRoteiroPresidente: number) => {
  router.push(`/${codRoteiroPresidente}`);
}

const excluirRoteiro = async (codRoteiroPresidente: number) => {
  try {
    const confirmaExclusao = await confirm?.({props: {title: 'Exclusão de Roteiro', 
      body: 'Tem certeza que deseja excluir o roteiro selecionado?'}});
    if(confirmaExclusao){
      await roteiroService.excluirRoteiro(codRoteiroPresidente);
      showSuccess("Roteiro excluído com sucesso!");
      buscarDados();
    }
  } catch (error) {
    showError("Erro ao excluir o roteiro!");
    console.error("Erro ao excluir:", error);
  }
}

function limparCampoApelido() {
  textoBuscaApelido.value = '';
}
</script>

<template>
  <b-container>
    <BForm @submit.prevent="buscarDados" class="mt-3 needs-validation">
      <div class="row">
        <div class="col-md-3">
          <BFormInput v-model="textoBuscaApelido" placeholder="Buscar por Apelido" type="search" />
          
        </div>
        
        <div class="col-md-4">
          <VueDatePicker placeholder="Selecione a data desejada."
                         v-model="dataSelecionada"
                         format="dd/MM/yyyy"
                         :enableTimePicker="false"
                        />
                         
          <div class="invalid-feedback">
            Selecione uma data.
          </div>
          
        </div>
        <div class="col-md-3">
          <BButton class="btn btn-success" type="submit">Pesquisar</BButton>
        </div>
      </div>
    </BForm>
    <div class="row px-2 overflow-y-auto listagem">
      <BTable :fields="camposTabela" :items="roteiros" class="table" :busy="buscandoDados" busyLoadingText="Buscando roteiros ..." :showEmpty="true">
        <template #empty="scope">
          <div class="text-center">
            <p class="mt-2">Nenhum roteiro encontrado.</p>
          </div>
        </template>
        <template #cell(acao)="data">
          <BButton variant="link" class="rounded-pill p-0 me-3" @click="duplicarRoteiro(data.item.codRoteiroPresidente)">
            <font-awesome-icon :icon="['fa', 'copy']"  alt="Botão duplicar roteiro" title="Duplicar" style="color: #38945b;" />
          </BButton>
          <BButton variant="link" class="rounded-pill p-0 px-1 me-3" @click="abrirRoteiro(data.item.codRoteiroPresidente)">
            <font-awesome-icon :icon="['fa', 'up-right-from-square']" alt="Abrir roteiro" title="Abrir" style="color: #007bff;" />
          </BButton>
          <BButton variant="link" class="rounded-pill p-0" @click="excluirRoteiro(data.item.codRoteiroPresidente)">
            <font-awesome-icon :icon="['fas', 'trash-can']" alt="Excluir roteiro" title="Excluir" style="color: #dc3505;" />
          </BButton>
        </template>
      </BTable>
    </div>
    <div class="row mt-2">
      <div class="col-12 d-flex justify-content-center">
        <BButton class="btn btn-primary" @click="voltar">Voltar</BButton>
      </div>
    </div>
  </b-container>
</template>

<style scoped>
.rounded-pill {
  border-radius: 10px;
}

.listagem {
  min-height: 100px;
  max-height: 400px;
}
</style>
