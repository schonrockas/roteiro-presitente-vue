<script setup lang="ts">
import { Orador } from '@/models/roteiro';
import WebSocketService from '@/services/websocketService';
import { computed } from 'vue';


export interface OradoresProps {
    oradores: Orador[],
    codRoteiro?: number | null
}

const props = defineProps<OradoresProps>();

const fields = [
        { key: 'textoAnuncio', label: 'Oradores' },
        { key: 'jaFalou', label: 'Falou?' },
        { key: 'exibirApresentacao', label: 'Exibir?'  }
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

</script>
<template>
    <b-table :items="props.oradores" :fields="fields">
      <template #cell(textoAnuncio)="data">
        {{ data.item.textoAnuncio }}
      </template>
      <template #cell(jaFalou)="data">
        <b-form-checkbox 
          @change="() => enviarAtualizacaoExibirOrador(data.item)"
          v-model="data.item.jaFalou"></b-form-checkbox>
      </template>
      <template #cell(exibirApresentacao)="data">
        <b-form-checkbox @change="() => enviarAtualizacaoExibirOrador(data.item)" 
          v-model="data.item.exibirApresentacao"></b-form-checkbox>
      </template>
    </b-table>
  </template>
<style>
    
</style>