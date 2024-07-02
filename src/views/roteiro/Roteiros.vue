<script setup lang="ts">
import {ref} from 'vue';
  import modeloService from '@/services/modelo-service';
  import VueDatePicker from '@vuepic/vue-datepicker';

  type RoteiroGrid = {
    codRoteiroPresidente: number,
    codReuniao: number,
    codOrgao: number,
    apelidoRoteiro: string,
    metadados: string,
    datRoteiro: number[]
  }

  const dataSelecionada = ref();
  const roteiros = ref<RoteiroGrid[]>([]);



  async function buscarDados(){
    if(dataSelecionada.value == null){
      //TODO lançar erro em alerta estilizado
    }

    try {

      roteiros.value = await modeloService.getRoteirosSalvos(
          `${dataSelecionada.value.getFullYear()}-${String(dataSelecionada.value.getMonth()).padStart(2, '0')}-${String(dataSelecionada.value.getDate()).padStart(2, '0')}`);
    } catch (error) {
      //TODO lançar erro em alerta estilizado
    }
  }

  const setDate = (value) => {
    if(value){
      dataSelecionada.value = value;
    } else {
      dataSelecionada.value = '';
    }
  }



</script>

<template>
    <div class="container">
      <div class="row justify-content-center">
        <BForm>
          <VueDatePicker class="mt-3"
                         placeholder="Selecione a data desejada."
                         :model-value="dataSelecionada"
                         @update:model-value="setDate"
                         format="dd/MM/yyyy"
                         :enableTimePicker="false"
                         text-input/>
          <BButtonGroup class="mt-2 d-flex justify-content-center align-items-center">
            <RouterLink to="/">
              <BButton class="btn btn-primary">Voltar</BButton>
            </RouterLink>
            <BButton class="btn btn-success" @click="buscarDados">Pesquisar</BButton>
          </BButtonGroup>
        </BForm>

        <ul>
          <li v-for="item in roteiros">{{item}}</li>
        </ul>



      </div>
    </div>
</template>

<style scoped>

</style>