<script setup lang="ts">
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';

export interface ItemSecaoAvulsaNavegacaoProps {
  secoesAvulsas: SecaoRoteiro[];
  codSecaoEmApresentacao?: string;
}

const props = withDefaults( defineProps<ItemSecaoAvulsaNavegacaoProps>(), {
  codSecaoEmApresentacao: ''
});

const emit = defineEmits(['apresentarSecao']);

</script>

<template>
  <div v-if="secoesAvulsas && secoesAvulsas.length > 0">
    <div v-for="(secao, indexSecao) in secoesAvulsas" :key="indexSecao">
      <div class="nav-item sub-title flex-container" :id="`item-${secao.uuid}`">
        <div :class="{'screen-sharing-div': secao.uuid == codSecaoEmApresentacao}"
             class="secao-avulsa-container d-flex justify-content-between align-items-center">
          <div>
            <VisibilidadeElemento :id-secao-roteiro="secao.uuid" v-model="secao.isVisivel"/>
            <LinkMenuLateral :titulo="`${secao.titulo}`"
                             :ancora="`${secao.uuid}`"
                             :is-apresentando="secao.uuid == codSecaoEmApresentacao"/>
          </div>
          <small class="secao-avulsa-label">(Seção Avulsa)</small>
          <JumpToSlideIcon :isApresentando="secao.uuid == codSecaoEmApresentacao" @apresentarSecao="() => emit('apresentarSecao', secao.uuid)" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.secao-avulsa-label {
  font-size: 0.675rem;
  color: #6c757d;
  margin-left: 10px;
}

.secao-avulsa-container:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}
.secao-avulsa-container {
  border: 2px solid #b6e7b0;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>