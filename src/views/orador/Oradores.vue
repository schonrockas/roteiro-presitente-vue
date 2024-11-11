<script setup lang="ts">
import WebSocketService from '@/services/websocketService';
import {computed, onMounted, ref, watch} from 'vue';
import {BFormCheckbox, BTable} from 'bootstrap-vue-next';
import axios from '@/plugins/axios';
import {Orador} from '@/views/orador/types/Orador';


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
                falou: orador.isFalou,
                chamado: orador.isChamado
            } 
        );
    } 
}

const oradoresAtualizados = ref<Orador[]>(props.oradores);
onMounted(() => {
    oradoresAtualizados.value = props.oradores;
});
watch(() => props.oradores, (newValue) => {
    oradoresAtualizados.value = newValue;
});

const oradoresAFavor = computed(() => {
  return props.oradores.filter(orador => orador.indFavoravelProposicao);
});

const oradoresContrarios = computed(() => {
  return props.oradores.filter(orador => !orador.indFavoravelProposicao);
});



let intervalId: ReturnType<typeof setInterval>;

const atualizarOradores = () => {
  const tipoListaOrador = oradoresAtualizados.value[0].nomeTipoLista;
  axios
    .get(`/v1/oradores/orgao/180/proposicao/${props.oradores[0].codProposicao}`)
    .then(({data}) => {
        oradoresAtualizados.value = data[tipoListaOrador];
        //TODO adicionar mensagem no websocket enviando a lista de oradores atualizada.
    });
}

watch(() => props.isApresentando, (newValue) => {
  if(newValue){
    atualizarOradores();
    intervalId = setInterval(() => {
      atualizarOradores();
    }, 30000);
  } else {
    clearInterval(intervalId);
  }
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