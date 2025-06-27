<script setup lang="ts">
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import ItemProcedimentalForm from './ItemProcedimentalForm.vue';
import {defineModel} from 'vue';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {useScrollingStore} from '@/stores/useScrollingStore';

export interface ItemProcedimentalProps {
  uuidSecaoRoteiro?: string;
  codRoteiro?: string;
  oradores?: Orador[] | undefined;
  id: string;
  codProposicao?: number;
  tipoListaOrador: TipoListaOrador;
}

export type ProcedimentalUpdatedMsg = {
  uuidSecaoRoteiro: string;
  valor: string;
};

export interface ItemProcedimentalEmits {
  (event: 'mudancaItemProcedimental', payload: ProcedimentalUpdatedMsg): void;
  (event: 'blur'): void;
  (event: 'atualizarOradores', payload: string): void;
}

defineProps<ItemProcedimentalProps>();

const roteiroProcedimental = defineModel<RoteiroProcedimental>({
  required: true,
});

const emit = defineEmits<ItemProcedimentalEmits>();

const {isIdSelected} = useScrollingStore();
</script>
<template>
  <CollapseWrapper
    v-show="roteiroProcedimental.isVisivel"
    :id="id"
    :is-rascunho="false"
    :abrir-collapse="
      uuidSecaoRoteiro?.includes(roteiroProcedimental.uuid) ||
      isIdSelected(roteiroProcedimental.uuid)
    "
    :label="`Requerimento de ${roteiroProcedimental.tipo}`"
  >
    <template #conteudo>
      <div class="collapse-content">
        <ItemProcedimentalForm
          v-model="roteiroProcedimental"
          :uuid-secao-roteiro="uuidSecaoRoteiro"
          :cod-roteiro="codRoteiro"
          :oradores="oradores"
          :cod-proposicao="codProposicao"
          :tipo-lista-orador="tipoListaOrador"
          :is-modelo="false"
          :show-oradores="true"
          :show-autor-selection="true"
          @mudanca-item-procedimental="(payload) => emit('mudancaItemProcedimental', payload)"
          @blur="emit('blur')"
          @atualizar-oradores="(payload) => emit('atualizarOradores', payload)"
        />
      </div>
    </template>
  </CollapseWrapper>
</template>

<style scoped>
:deep .botao-accordion {
  border: 1px;
  background-color: #f9f9f9;
  padding: 10px;
  border-left: 4px solid #507c3f;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); /* Example: Change box shadow */
  font-size: 16px;
  font-weight: bold;
  color: black;
}

:deep .seta-accordion {
  color: #141414;
}

.collapse-content {
  border-left: 4px solid #507c3f;
  padding: 10px;
}
</style>
