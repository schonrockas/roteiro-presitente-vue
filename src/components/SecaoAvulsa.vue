<script setup lang="ts">
import { ref, toRef } from 'vue';

interface Secao {
  titulo: string;
  valor: string;
}

interface SecaoAvulsaProps {
  secaoAvulsa: Secao[];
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
</script>

<template>
  <div class="d-flex justify-content-end mt-4">
    <button @click="adicionarSecaoAvulsa" class="btn btn-outline-primary mb-3">
      Adicionar seção avulsa
    </button>
  </div>
  <div v-for="(campo, index) in secaoAvulsa" :key="index" class="mb-3">
    <div class="card mt-4">
      <div class="card-body div-custom-fields">
        <div class="d-flex justify-content-between align-items-center col-11 mb-2">
          <InputEditavel v-model="campo.titulo" />
        </div>
        <textarea v-model="campo.valor" placeholder="Valor" class="form-control"></textarea>
        <button @click="removerSecaoAvulsa(index)" class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2">
          <font-awesome-icon :icon="['fas', 'trash-can']" />
        </button>
      </div>
    </div>
  </div>
</template>
