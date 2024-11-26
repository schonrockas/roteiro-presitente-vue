<script setup lang="ts">
import {ref, watch} from 'vue';
import {v4 as uuidv4} from 'uuid';
import InputEditavel from './InputEditavel.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {BFormGroup} from 'bootstrap-vue-next';

export interface SecaoAvulsaProps {
  modelValue: SecaoRoteiro[];
  uuidElementoPai?: string;
}

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();


const props = withDefaults(defineProps<SecaoAvulsaProps>(), {
  uuidElementoPai: ''
});

export interface secaoAvulsaEmits {
  (event: 'update:modelValue', payload: SecaoRoteiro[]) : void;
  (event: 'keyup', payload: SecaoRoteiro) : void;
  (event: 'blur') : void;
  (event: 'remove', payload: number) : void;
  
}

const emit = defineEmits<secaoAvulsaEmits>();

const secoesAvulsas = ref<SecaoRoteiro[]>(props.modelValue);

watch(secoesAvulsas, (newVal) => {
  emit('update:modelValue', newVal);
}, { deep: true });

const adicionarSecaoAvulsa = () => {
  const novaSecao: SecaoRoteiro = {
    uuid: props.uuidElementoPai !== '' ? props.uuidElementoPai + '@' + uuidv4() : uuidv4(),
    titulo: 'Titulo (clique para editar)',
    valor: '',
    isVisivel: true
  };
  if (!secoesAvulsas.value) {
    secoesAvulsas.value = [];
  }
  emit('keyup', novaSecao)
  secoesAvulsas.value.push(novaSecao);
};

const removerSecaoAvulsa = (uuid: string) => {
  for(const [index, secao] of secoesAvulsas.value.entries()){
    if(secao.uuid === uuid){
      secoesAvulsas.value.splice(index, 1);
      emit('remove', index);
    }
  }  
};

const {secaoRoteiroEmApresentacao} = useHandleApresentacao();
</script>

<template>
  <div class="d-flex justify-content-end mt-4">
    <button @click="adicionarSecaoAvulsa" class="btn btn-success btn-sm d-flex align-items-center position-relative" title="Adicionar seção avulsa">
      <font-awesome-icon icon="fa-arrow-left" class="me-2" />
      <span class="slide-text">Adicionar Seção Avulsa</span>
    </button>
  </div>
  <div v-for="secao in secoesAvulsas" :key="secao.uuid" class="mb-3">
    <div class="row mt-4" :id="`${secao.uuid}`" :class="{'screen-sharing-div': secaoRoteiroEmApresentacao === secao.uuid}"  v-show="secao.isVisivel">
      <div class="col-xs-12 col-md-12 position-relative">
        <div class="d-flex justify-content-between align-items-center col-11 mb-2">
          <InputEditavel v-model="secao.titulo" textClass="h5"
                         @keyup="emit('keyup', secao)" 
                         :disabled="estadoSecoesRoteiro.get(secao.uuid)?.emEdicao"/>
        </div>

        <BFormGroup
          :invalid-feedback="estadoSecoesRoteiro.get(secao.uuid)?.msgEdicao"
          :state="!estadoSecoesRoteiro.get(secao.uuid)?.emEdicao"
          class="mb-0">

          <textarea v-model="secao.valor" 
                    placeholder="Valor"
                    :disabled="estadoSecoesRoteiro.get(secao.uuid)?.emEdicao"
                    @keyup="emit('keyup', secao)"
                    @blur="emit('blur')"
                    class="form-control">
          </textarea>

        </BFormGroup>
        <font-awesome-icon class="efeito-pulse screen-sharing-icon" v-if="secaoRoteiroEmApresentacao === secao.uuid" :icon="['fa', 'desktop']"/>
        <div class="d-flex position-absolute top-0 end-0 m-2 align-items-center">
          <button @click="removerSecaoAvulsa(secao.uuid)" v-if="secaoRoteiroEmApresentacao !== secao.uuid" class="btn btn-danger btn-sm me-0">
            <font-awesome-icon :icon="['fas', 'trash-can']" />
          </button>
       </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.btn .slide-text {
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  transition: max-width 0.5s ease, opacity 0.5s ease;
  opacity: 0;
}

.btn:hover .slide-text {
  max-width: 200px;
  opacity: 1;
}

.position-relative {
  position: relative;
}
</style>