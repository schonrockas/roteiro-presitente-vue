<script setup lang="ts">
import { ref, toRef } from 'vue';
import { useEstadoEdicaoSimultanea } from '@/composables/useEstadoEdicaoSimultanea';

interface Secao {
  titulo: string;
  valor: string;
}

interface SecaoAvulsaProps {
  secaoAvulsa: Secao[]
}

const props = defineProps<SecaoAvulsaProps>();

const secaoAvulsa = toRef(props, 'secaoAvulsa'); // Transformando a propriedade em uma referência reativa

const adicionarSecaoAvulsa = () => {
  const index = secaoAvulsa.value.length + 1;
  const titulo = `Titulo ${index} (clique para editar)`;
  secaoAvulsa.value.push({ titulo, valor: '' });
};

const removerSecaoAvulsa = (index: number) => {
  secaoAvulsa.value.splice(index, 1);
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
        <button @click="adicionarSecaoAvulsa" class="btn btn-primary btn-sm">
          Adicionar Seção
        </button>
      </div>
    </div>
    <div v-for="(campo, index) in secaoAvulsa" :key="index" class="mb-3">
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
