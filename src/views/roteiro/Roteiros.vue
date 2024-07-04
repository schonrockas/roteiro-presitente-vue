<script setup lang="ts">
import {ref} from 'vue';
import modeloService from '@/services/modelo-service';
import VueDatePicker from '@vuepic/vue-datepicker';
import {BTable, TableFieldRaw} from "bootstrap-vue-next";
import {useRouter} from "vue-router";

const dataSelecionada = ref();
  const roteiros = ref<RoteiroItemGrid[]>([]);
  const router = useRouter();

  const camposTabela: Exclude<TableFieldRaw<RoteiroItemGrid>, string>[] = [
    {key: 'datRoteiro', label: 'Data', sortable: true},
    {key: 'apelidoRoteiro', label: 'Apelido', sortable: false},
    {key: 'codReuniao', label: 'Código Reunião', sortable: false},
    {key: 'codOrgao', label: 'Código Órgão', sortable: false},
    {key: 'tipoCancelamento', label: 'Tipo Cancelamento', sortable: false},
    {key: 'acao', label: 'Ação', sortable: false}
  ]

  async function buscarDados(){
    if(dataSelecionada.value == null){
      //TODO lançar erro em alerta estilizado
    }

    try {
       roteiros.value = await modeloService.getRoteirosSalvos(dataSelecionada.value.toISOString());
    } catch (error) {
      //TODO lançar erro em alerta estilizado
    }
  }

  const voltar = () => {
    router.push('/');
  }

  const duplicarRoteiro = async (codRoteiroPresidente: string) => {
    try {
      await modeloService.duplicarRoteiro(codRoteiroPresidente);
      // this.toast.success("Roteiro duplicado com sucesso!");
      buscarDados();
    } catch (error) {
      console.error("Erro ao duplicar:", error);
    }
  }

  const abrirRoteiro = async (codRoteiroPresidente: string) => {
   //TODO redirecionar para a rota correta.
    router.push('/');
  }

  const excluirRoteiro = async (codRoteiroPresidente: string): Promise<void> => {
    try {
      await modeloService.excluirRoteiro(codRoteiroPresidente);
      buscarDados();
      // this.toast.success("Roteiro excluído com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir:", error);
      // this.alert.error("Erro ao excluir o roteiro. Por favor, tente novamente.");
    }
}


</script>

<template>
    <b-container>
      <BForm @submit="buscarDados" class="mt-3 needs-validation" >
        <div class="row">
          <div class="col-md-6">
            <VueDatePicker placeholder="Selecione a data desejada."
                           v-model="dataSelecionada"
                           @update:model-value="setDate"
                           format="dd/MM/yyyy"
                           :enableTimePicker="false"
                           required/>
            <div class="invalid-feedback">
              Selecione uma data.
            </div>
          </div>
          <div class="col-md-6">
            <BButton class="btn btn-success" type="submit">Pesquisar</BButton>
          </div>
        </div>
      </BForm>
      <div class="row px-2 overflow-y-auto listagem">
        <BTable :fields="camposTabela" :items="roteiros" class="table">
          <template #cell(acao)="data">
            <BButton variant="link" class="rounded-pill p-0" @click="duplicarRoteiro(data.item.codRoteiroPresidente)">
              <font-awesome-icon icon="fa-solid fa-circle-plus" alt="Botão duplicar roteiro" title="Duplicar" style="color: #38945b;" />
            </BButton>
            <BButton variant="link" class="rounded-pill p-0 px-1" @click="abrirRoteiro(data.item.codRoteiroPresidente)">
              <font-awesome-icon :icon="['fas', 'link']" alt="Abrir roteiro" title="Abrir" style="color: #007bff;" />
            </BButton>
            <BButton variant="link" class="rounded-pill p-0" @click="excluirRoteiro(data.item.codRoteiroPresidente)">
              <font-awesome-icon :icon="['fas', 'trash-can']" alt="Excluir roteiro" title="excluir" style="color: #dc3505;" />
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
  border-radius: 10px; /* Adjust the value to make the button more or less rounded */
}
.listagem {
  height: 400px;
}
</style>