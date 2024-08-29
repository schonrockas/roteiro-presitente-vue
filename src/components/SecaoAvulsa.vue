<script setup lang="ts">
import { ref, toRef } from 'vue';
import { useEstadoEdicaoSimultanea } from '@/composables/useEstadoEdicaoSimultanea';

interface Secao {
  titulo: string;
  valor: string;
  localizacao: string;
}

interface SecaoAvulsaProps {
  secaoAvulsa: Secao[];  
  localizacao: string;

}

const props = defineProps<SecaoAvulsaProps>();
const localizacao = (props.localizacao) ? props.localizacao : 'roteiro';

const secaoAvulsa = toRef(props, 'secaoAvulsa'); // Transformando a propriedade em uma referência reativa

const adicionarSecaoAvulsa = () => {
  const secoesFiltradas = filtrarSecoesAvulsas(localizacao);
  const index = secoesFiltradas.length + 1;

  const titulo = `Titulo ${index} (clique para editar)`;
  secaoAvulsa.value.push({ titulo, valor: '', localizacao: localizacao });
};

const removerSecaoAvulsa = (index: number) => {
  const secoesFiltradas = filtrarSecoesAvulsas(localizacao);
  const secaoIndex = secaoAvulsa.value.indexOf(secoesFiltradas[index]);
  if (secaoIndex !== -1) {
    secaoAvulsa.value.splice(secaoIndex, 1);
  }
};

const filtrarSecoesAvulsas = (localizacao: string) => {
  return secaoAvulsa.value.filter(campo => campo.localizacao === localizacao);
};

const disabled = ref(false);

const emit = defineEmits(['keyup', 'blur']);

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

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
    <div v-if="filtrarSecoesAvulsas(localizacao).length === 0" class="alert alert-info">
      Nenhuma seção avulsa cadastrada
    </div>
    <div v-for="(campo, index) in filtrarSecoesAvulsas(localizacao)" :key="index" class="mb-3">
      <div class="card mt-4">
        <div class="card-body div-custom-fields">
          <div class="d-flex justify-content-between align-items-center col-11 mb-2">
            <InputEditavel v-model="campo.titulo" />
          </div>
          <BFormGroup
            :invalid-feedback="estadoSecoesRoteiro.get(campo.titulo)?.msgEdicao"
            :state="!estadoSecoesRoteiro.get(campo.titulo)?.emEdicao"
            class="mb-0"
          >
            <textarea v-model="campo.valor" 
                      placeholder="Valor" 
                      :disabled="disabled"
                      @keyup="emit('keyup', campo.titulo)"
                      @blur="emit('blur')"
                      class="form-control"></textarea>
          </BFormGroup>
          <button @click="removerSecaoAvulsa(index)" 
              class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2">
            <font-awesome-icon :icon="['fas', 'trash-can']" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>