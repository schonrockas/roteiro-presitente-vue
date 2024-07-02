<script setup lang="ts">
import {ref, watch} from 'vue';
  import modeloService from '@/services/modelo-service';
  import VueDatePicker from '@vuepic/vue-datepicker';


  const dataSelecionada = ref<Date>(new Date());
  const roteiros = ref(null);

  watch(dataSelecionada, (novaDataSelecionada) => console.log(novaDataSelecionada));

  async function buscarDados(){
    if(dataSelecionada.value == null){
      //TODO lançar erro em alerta estilizado
    }

    try {
      roteiros.value = await modeloService.getRoteirosSalvos(dataSelecionada.value);
    } catch (error) {
      //TODO lançar erro em alerta estilizado
    }
  }



</script>

<template>
  <div>

    <div>
      <div class="row justify-content-center">
        <BForm @submit.stop.prevent>
          <VueDatePicker class="mt-3" v-model="dataSelecionada" placeholder="Selecione a data desejada." format="dd/MM/yyyy" :model-value="date"></VueDatePicker>
          <BButtonGroup class="mt-2 d-flex justify-content-center align-items-center">
            <RouterLink to="/">
              <BButton class="btn btn-primary">Voltar</BButton>
            </RouterLink>
            <BButton class="btn btn-success" @click="buscarDados">Pesquisar</BButton>
          </BButtonGroup>
        </BForm>

      </div>
    </div>
  </div>
</template>

<style scoped>

</style>