<script setup lang="ts">
import {Orador} from '@/models/roteiro';
import WebSocketService from '@/services/websocketService';
import {computed} from 'vue';
import {BFormCheckbox, BTable} from 'bootstrap-vue-next';


export interface OradoresProps {
    oradores: Orador[],
    codRoteiro?: number | null,
    isApresentando?: boolean
}

const props = withDefaults(defineProps<OradoresProps>(), {
    isApresentando: false,
    codRoteiro: null
});

const fields = [
        { key: 'nomeOradorFormatado', label: 'Oradores' },
        { key: 'situacaoChamado', label: 'Chamado?' },
        { key: 'situacaoFalou', label: 'Falou?'  }
];


const topicoOradores = computed(
        () => `roteiroPresidente/${props.codRoteiro}/orador/exibir`
    );


const enviarAtualizacaoExibirOrador = (orador : Orador) => {
    if(props.codRoteiro){
      WebSocketService.sendMessage(topicoOradores.value, 
            {   
                idOrador: orador.ideCadastro, 
                exibirApresentacao: orador.exibirApresentacao,
                falou: orador.jaFalou
            } 
        );
    } 
}

const variante = computed(() => {
  return props.isApresentando ? 'danger' : 'info';
});

const oradoresAFavor = computed(() => {
  return props.oradores.filter(orador => orador.indFavoravelProposicao);
});

const oradoresContrarios = computed(() => {
  return props.oradores.filter(orador => !orador.indFavoravelProposicao);
});

</script>
<template>
  <div class="row" :class="{'screen-sharing-div': isApresentando}">
    <div class="col-6">
      <BTable :items="oradoresAFavor" :fields="fields" :variant="'info'">
        <template #head(nomeOradorFormatado)>
          {{  'A favor:' }}
        </template>
        <template #cell(situacaoChamado)="data">
          <BFormCheckbox
            @change="() => enviarAtualizacaoExibirOrador(data.item)"
            v-model="data.item.isChamado"></BFormCheckbox>
        </template>
        <template #cell(situacaoFalou)="data">
          <BFormCheckbox @change="() => enviarAtualizacaoExibirOrador(data.item)"
                         v-model="data.item.isFalou"></BFormCheckbox>
        </template>
      </BTable>
    </div>
    <div class="col-6">
      <BTable :items="oradoresContrarios" :fields="fields" :variant="'danger'">
        <template #head(nomeOradorFormatado)>
          {{ 'Contra:' }}
        </template>
        <template #cell(situacaoChamado)="data">
          <BFormCheckbox
            @change="() => enviarAtualizacaoExibirOrador(data.item)"
            v-model="data.item.isChamado"></BFormCheckbox>
        </template>
        <template #cell(situacaoFalou)="data">
          <BFormCheckbox @change="() => enviarAtualizacaoExibirOrador(data.item)"
                         v-model="data.item.isFalou"></BFormCheckbox>
        </template>
      </BTable>
    </div>
  </div>

  </template>
<style>
    
</style>