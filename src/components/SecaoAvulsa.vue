<script setup lang="ts">
import { dadosEdicao } from '@/composables/useEstadoEdicaoSimultanea';
import { SecaoAvulsa } from '@/models/roteiro';
import { v4 as uuidv4 } from 'uuid';
import InputEditavel from './InputEditavel.vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';

export interface SecaoAvulsaProps {
  estadoEdicao: Map<string, dadosEdicao>
}

const props = defineProps<SecaoAvulsaProps>();

const secoesAvulsas = defineModel<{[key:string] : SecaoAvulsa}>();
const store = useRoteiroStore();

const adicionarSecaoAvulsa = () => {
  if(secoesAvulsas.value){
    const titulo = `Titulo (clique para editar)`;
    let uuid = uuidv4();
    secoesAvulsas.value[uuid] = {titulo: titulo, valor: ''};
    store.adicionarSecaoAvulsaMenu({ uuid, titulo });
  }
};

const removerSecaoAvulsa = (key: string) => {
  if(secoesAvulsas.value){
    delete secoesAvulsas.value[key];
  }
};

const emit = defineEmits(['keyup', 'blur']);

</script>

<template>
  <div class="d-flex justify-content-end mt-4">
  </div>
  <div class="card mt-4 p-2">
    <div class="row">
      <div class="col-6">
        <h5 class="card-title">Seções Avulsas</h5>
      </div>
      <div class="col-6 d-flex justify-content-end">
        <button @click="adicionarSecaoAvulsa" class="btn btn-success btn-sm">
          <font-awesome-icon icon="fa-plus" />
        </button>
      </div>
    </div>
    <hr class="mt-2 mb-3">
    <div v-if="secoesAvulsas && Object.keys(secoesAvulsas).length == 0" class="alert alert-info">
      Nenhuma seção avulsa cadastrada
    </div>
    <div v-for="[key, campo] in new Map(Object.entries(secoesAvulsas))" :key="key" class="mb-3">
      <div class="card mt-4">
        <div class="card-body div-custom-fields">
          <div class="d-flex justify-content-between align-items-center col-11 mb-2">
            
            <InputEditavel v-model="campo.titulo"
                           @keyup="emit('keyup', key)" 
                           :disabled="estadoEdicao?.get(key)?.emEdicao"/>
          </div>
          <BFormGroup
            :invalid-feedback="estadoEdicao?.get(key)?.msgEdicao"
            :state="!estadoEdicao?.get(key)?.emEdicao"
            class="mb-0"
          >
            <textarea v-model="campo.valor" 
                      placeholder="Valor"
                      :disabled="estadoEdicao?.get(key)?.emEdicao"
                      @keyup="emit('keyup', key)"
                      @blur="emit('blur')"
                      class="form-control"></textarea>
          </BFormGroup>
          <button @click="removerSecaoAvulsa(key)" 
              class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2">
            <font-awesome-icon :icon="['fas', 'trash-can']" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>