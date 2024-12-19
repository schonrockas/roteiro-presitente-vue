<script setup lang="ts">
import WebSocketService from '@/services/websocketService';
import {computed, onMounted, ref, watch} from 'vue';
import {BFormCheckbox, BTable} from 'bootstrap-vue-next';
import axios, { tratarErroPadrao } from '@/plugins/axios';
import { OradorMessage, useAtualizarOradoresWs } from '@/composables/useAtualizarOradoresWs';
import { Orador } from '@/views/orador/types/Orador';
import { Proposicao } from '../ordemDia/types/Proposicao';
import { useCustomToast } from '@/utils/messageToast';
import { useRoteiroStore } from '@/stores/useRoteiroStore';

export interface OradoresProps {
  oradores: Orador[],
  codRoteiro?: number | null,
  isApresentando?: boolean,
  tipo?: string,
  labelDestaque?: string,
  proposicao? : Proposicao,
  indexSessao?: number,
  indexSubsessao?: number,
  indexProposicao?: number
}

const props = withDefaults(defineProps<OradoresProps>(), {
  isApresentando: false,
  codRoteiro: null,
  labelDestaque: 'Destaque',
  tipo: '',
  proposicao: undefined,
  indexSessao: 0,
  indexSubsessao: 0,
  indexProposicao: 0
});

const fields = [
  {key: 'nomeOradorFormatado', label: 'Oradores'},
  {key: 'situacaoChamado', label: 'Chamado?'},
  {key: 'situacaoFalou', label: 'Falou?'},
];

const msg = useCustomToast();

const {topicoAtualizarOradores} = useAtualizarOradoresWs(
  props.codRoteiro ?? 0,
);

const handleMessagemAtualizarOradores = (message: OradorMessage): void => {
  try {
    if(props.indexSessao === message.indexSessao && props.indexSubsessao === message.indexSubsessao && props.indexProposicao === message.indexProposicao){
      oradoresAtualizados.value = message.oradores;
    }
  } catch (error){
    msg.showError(tratarErroPadrao(error));
  }
};

const store = useRoteiroStore();

const oradoresAtualizados = ref<Orador[]>(props.oradores);
const isUpdating = ref(false); // Variável reativa para controlar o estado do loader

onMounted(() => {
  oradoresAtualizados.value = props.oradores;
  if(store.roteiroEmEdicao.codRoteiroPresidente){
    WebSocketService.subscribe(topicoAtualizarOradores.value, handleMessagemAtualizarOradores);
   }
});

watch(
  () => props.oradores,
  (newValue) => {
    oradoresAtualizados.value = newValue;
  }
);

const oradoresAFavor = computed(() => {
  return oradoresAtualizados.value.filter(
    (orador) => orador.indFavoravelProposicao
  );
});

const oradoresContrarios = computed(() => {
  return oradoresAtualizados.value.filter(
    (orador) => !orador.indFavoravelProposicao
  );
});

const { enviarMensagemAtualizarOradores } = useAtualizarOradoresWs(props.codRoteiro ?? 0);

let intervalId: ReturnType<typeof setInterval>;

const atualizarOradores = (sendWebSocketMessage = true): void => {
  
  isUpdating.value = true; // Mostra o loader
  
  const tipoListaOrador = oradoresAtualizados.value[0]?.nomeTipoLista;

  if (!tipoListaOrador) {
    isUpdating.value = false; // Esconde o loader
    return;
  }
  
  axios
    .get(`/v1/oradores/orgao/180/proposicao/${props.proposicao?.codProposicao}`)
    .then(({ data }) => {
      if (props.tipo && props.tipo === 'DESTAQUE') {
        const destaque = props.labelDestaque?.split(' - ')[0];
        data[tipoListaOrador] = data[tipoListaOrador].filter(
          (orador: Orador) => {
            return orador.nomeDestaque === destaque;
          }
        );
      }
      oradoresAtualizados.value = data[tipoListaOrador];

      const oradorMessage = {
        uuidRoteiroProposicao: typeof props.proposicao?.roteiro === 'string' ? props.proposicao.roteiro : '',
        oradores: data[tipoListaOrador],
        tipoLista: tipoListaOrador,
        codProposicao: props.proposicao?.codProposicao ?? 0,
        indexSessao: props.indexSessao,
        indexSubsessao : props.indexSubsessao,
        indexProposicao: props.indexProposicao
      };

      if (sendWebSocketMessage) { 
        enviarMensagemAtualizarOradores(oradorMessage);
      }
    })
    .catch((error) => {
      console.error('Erro ao atualizar oradores:', error);
    })
    .finally(() => {
      isUpdating.value = false; // Esconde o loader
    });
};

watch(
  () => props.isApresentando,
  (newValue) => {
    if (newValue) {
      atualizarOradores();
      intervalId = setInterval(() => {
        atualizarOradores();
      }, 10000);
    } else {
      clearInterval(intervalId);
    }
  }
);
</script>

<template>
  <div class="table-container">
    <!-- Contêiner do botão -->
    <div class="button-container">
      <button
        class="btn btn-primary update-button"
        :disabled="isUpdating"
        @click="() => atualizarOradores()"
      >
        <span
          v-if="isUpdating"
          class="spinner-border spinner-border-sm"
          role="status"
          aria-hidden="true"
        />
        <span v-if="!isUpdating">Atualizar Oradores</span>
      </button>
    </div>

    <!-- Contêiner das tabelas -->
    <div
      class="d-flex flex-wrap"
      :class="{'screen-sharing-div': isApresentando}"
    >
      <div class="table-column col-12 col-md-6 mb-4">
        <div class="table-responsive">
          <BTable
            :items="oradoresAFavor"
            :fields="fields"
            :variant="'info'"
          >
            <template #head(nomeOradorFormatado)>
              {{ 'A favor:' }}
            </template>
            <template #cell(situacaoChamado)="data">
              <BFormCheckbox
                v-model="data.item.isChamado"
                :disabled="true"
              />
            </template>
            <template #cell(situacaoFalou)="data">
              <BFormCheckbox
                v-model="data.item.isFalou"
                :disabled="true"
              />
            </template>
          </BTable>
        </div>
      </div>
      <div class="table-column col-12 col-md-6 mb-4">
        <div class="table-responsive">
          <BTable
            :items="oradoresContrarios"
            :fields="fields"
            :variant="'danger'"
          >
            <template #head(nomeOradorFormatado)>
              {{ 'Contra:' }}
            </template>
            <template #cell(situacaoChamado)="data">
              <BFormCheckbox
                v-model="data.item.isChamado"
                :disabled="true"
              />
            </template>
            <template #cell(situacaoFalou)="data">
              <BFormCheckbox
                v-model="data.item.isFalou"
                :disabled="true"
              />
            </template>
          </BTable>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.button-container {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  margin-bottom: 1rem;
  position: relative;
}

@media (max-width: 768px) {
  .button-container {
    justify-content: center;
  }
}

.update-button {
  opacity: 0.9;
  transition: opacity 0.3s ease;
}

.update-button:hover {
  opacity: 1;
}

.spinner-border {
  margin-right: 5px;
}

.table-container {
  display: flex;
  flex-direction: column;
}

.table-column {
  flex: 1 1 50%;
  min-width: 300px;
}

@media (max-width: 768px) {
  .table-column {
    flex: 1 1 100%;
  }
}
</style>
