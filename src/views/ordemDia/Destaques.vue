<script setup lang="ts">
import {defineModel} from 'vue';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import DestaqueForm from './DestaqueForm.vue';
import {RoteiroDestaques} from '@/views/ordemDia/types/Procedimental';
import {Orador} from '@/views/orador/types/Orador';
import {useScrollingStore} from '@/stores/useScrollingStore';

export interface DestaquesProps {
  uuidSecaoRoteiroEmApresentacao?: string;
  oradores?: Orador[];
  codRoteiro: string;
  codProposicao: number;
}

defineProps<DestaquesProps>();

const destaques = defineModel<RoteiroDestaques[]>({required: true});

export type DestaqueUpdateMsg = {
  indexProcedimental: number;
  uuid: string;
  valor: string;
};

export interface DestaquesEmits {
  (event: 'mudancaItemProcedimental', payload: DestaqueUpdateMsg): void;
  (event: 'blur'): void;
  (event: 'atualizarOradores', payload: string): void;
  (event: 'apresentarSecao', payload: {uuidSecaoRoteiro: string}): void;
}

const emit = defineEmits<DestaquesEmits>();

const updateDestaque = (index: number, value: RoteiroDestaques): void => {
  destaques.value[index] = value;
};

const {isIdSelected} = useScrollingStore();
</script>

<template>
  <CollapseWrapper
    v-for="(destaqueRoteiro, index) in destaques"
    v-show="destaqueRoteiro.isVisivel"
    :id="destaqueRoteiro.uuid"
    :key="destaqueRoteiro.uuid"
    :collapse-id="destaqueRoteiro.uuid"
    :is-rascunho="false"
    :abrir-collapse="
      uuidSecaoRoteiroEmApresentacao?.includes(destaqueRoteiro.uuid) ||
        isIdSelected(destaqueRoteiro.uuid)
    "
    :label="`${destaqueRoteiro.titulo}`"
  >
    <template #conteudo>
      <div class="collapse-content">
        <DestaqueForm
          :model-value="destaqueRoteiro"
          :uuid-secao-roteiro-em-apresentacao="uuidSecaoRoteiroEmApresentacao"
          :oradores="oradores"
          :cod-roteiro="codRoteiro"
          :cod-proposicao="codProposicao"
          :index="index"
          @update:model-value="(value) => updateDestaque(index, value)"
          @mudanca-item-procedimental="(payload) => emit('mudancaItemProcedimental', payload)"
          @blur="emit('blur')"
          @atualizar-oradores="(payload) => emit('atualizarOradores', payload)"
          @apresentar-secao="(payload) => emit('apresentarSecao', payload)"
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
