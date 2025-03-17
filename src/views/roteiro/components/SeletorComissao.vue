<script setup lang="ts">
import AutocompleteAsync from '@/components/AutocompleteAsync.vue';
import {CategoriaOrgao} from '../domain/roteiro';
import {SelectOption} from '../../../components/AutocompleteAsync.vue';

export interface SeletorComissaoProps {
  perfilAtivo: number;
}

defineProps<SeletorComissaoProps>();

const emit = defineEmits(['comissaoSelecionada']);

const opcaoSelecionada = defineModel<SelectOption | null>({required: true});

function onComissaoTemporariaSelecionada(): void {
  if (opcaoSelecionada.value) {
    emit('comissaoSelecionada', Number(opcaoSelecionada.value.value));
  }
}
</script>
<template>
  <div
    v-if="perfilAtivo == CategoriaOrgao.ComissaoTemporaria"
    class="card mt-4 p-2"
  >
    <h5 class="card-title">Comissão</h5>
    <div class="card-body">
      <AutocompleteAsync
        id="comissoes-temporarias"
        v-model="opcaoSelecionada"
        api-url="/v1/orgaos/comissoes-temporarias/selectOptions"
        @selecionado="onComissaoTemporariaSelecionada"
      />
    </div>
  </div>
</template>
