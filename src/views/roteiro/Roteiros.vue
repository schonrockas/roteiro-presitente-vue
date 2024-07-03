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
    {key: 'datRoteiro', label: 'Data', sortable: false},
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


</script>

<template>
    <div class="container-fluid container--custom">
      <BForm @submit="buscarDados" class="mt-3">
        <div class="row">
          <div class="col-md-6">
            <VueDatePicker placeholder="Selecione a data desejada."
                           v-model="dataSelecionada"
                           @update:model-value="setDate"
                           format="dd/MM/yyyy"
                           :enableTimePicker="false"
                           text-input
                           required/>
          </div>
          <div class="col-md-6">
            <BButton class="btn btn-success" type="submit">Pesquisar</BButton>
          </div>
        </div>
      </BForm>
      <div class="row px-2">
        <BTable :fields="camposTabela" :items="roteiros" class="table">
        </BTable>
      </div>
      <div class="row">
        <div class="col-12 d-flex justify-content-center">
          <BButton class="btn btn-primary" @click="voltar">Voltar</BButton>
        </div>
      </div>
    </div>
</template>

<style scoped>

</style>