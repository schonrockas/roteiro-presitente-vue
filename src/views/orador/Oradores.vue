<script setup lang="ts">
import WebSocketService from '@/services/websocketService';
import {computed, onMounted, ref, watch} from 'vue';
import {BFormCheckbox, BTable} from 'bootstrap-vue-next';
import axios from '@/plugins/axios';
import {useAtualizarOradoresWs} from '@/composables/useAtualizarOradoresWs';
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
// aqui start update
watch(() => props.oradores, (newValue) => {
    oradoresAtualizados.value = newValue;
});

const oradoresAFavor = computed(() => {
  return oradoresAtualizados.value.filter(orador => orador.indFavoravelProposicao);
});

const oradoresContrarios = computed(() => {
  return oradoresAtualizados.value.filter(orador => !orador.indFavoravelProposicao);
});

const {enviarMensagemAtualizarOradores} = useAtualizarOradoresWs(props.codRoteiro ?? 0, ref('sessionId'));

let intervalId: ReturnType<typeof setInterval>;

const atualizarOradores = () => {
  const tipoListaOrador = oradoresAtualizados.value[0].nomeTipoLista;
  axios
    .get(`/v1/oradores/orgao/180/proposicao/${props.oradores[0].codProposicao}`)
    // .get(`http://localhost:8080/v1/simulator/oradores`)
    .then(({data}) => {
        console.log(data[tipoListaOrador] === oradoresAtualizados.value);
        //so posso atualizar se a lista for diferente.
        if(data[tipoListaOrador] === oradoresAtualizados.value){
          return;
        }
        oradoresAtualizados.value = data[tipoListaOrador];
        enviarMensagemAtualizarOradores();
    });
}

watch(() => props.isApresentando, (newValue) => {
  if(newValue){
    atualizarOradores();
    intervalId = setInterval(() => {
      atualizarOradores();
    }, 10000);
  } else {
    clearInterval(intervalId);
  }
});

</script>
<template>
  <div class="table-container d-flex flex-wrap" :class="{'screen-sharing-div': isApresentando}">
    <div class="table-column col-12 col-md-6 mb-4">
      <div class="table-responsive">
        <BTable :items="oradoresAFavor" :fields="fields" :variant="'info'">
          <template #head(nomeOradorFormatado)>
            {{ 'A favor:' }}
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
    <div class="table-column col-12 col-md-6 mb-4">
      <div class="table-responsive">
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
    <button class="btn btn-primary update-button" @click="atualizarOradores">
      Atualizar Oradores
    </button>
  </div>
</template>


<style scoped>

.update-button {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1000;
  opacity: 0.8;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: opacity 0.3s ease, box-shadow 0.3s ease;
}

.update-button:hover {
  opacity: 1;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
}

.table-container {
  position: relative;
  display: flex;
  flex-wrap: wrap;
}

.table-column {
  min-width: 300px;
  flex: 1 1 50%;
}
    
</style>