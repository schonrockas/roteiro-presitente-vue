<script setup lang="ts">
import WebSocketService from '@/services/websocketService';
import {computed, onMounted, ref, watch} from 'vue';
import {BFormCheckbox, BTable} from 'bootstrap-vue-next';
import axios from '@/plugins/axios';
import { useAtualizarOradoresWs } from '@/composables/useAtualizarOradoresWs';
import { Orador } from '@/views/orador/types/Orador';
import { Proposicao } from '../ordemDia/types/Proposicao';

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
});

const fields = [
  {key: 'nomeOradorFormatado', label: 'Oradores'},
  {key: 'situacaoChamado', label: 'Chamado?'},
  {key: 'situacaoFalou', label: 'Falou?'},
];

const topicoOradores = computed(
  () => `roteiroPresidente/${props.codRoteiro}/orador/exibir`
);

const enviarAtualizacaoExibirOrador = (orador: Orador): void => {
  if (props.codRoteiro) {
    WebSocketService.sendMessage(topicoOradores.value, {
      idOrador: orador.ideCadastro,
      exibirApresentacao: orador.exibirApresentacao,
      falou: orador.isFalou,
      chamado: orador.isChamado,
    });
  }
};

const oradoresAtualizados = ref<Orador[]>(props.oradores);
const isUpdating = ref(false); // Variável reativa para controlar o estado do loader
const {topicoAtualizarOradores} = useAtualizarOradoresWs(props.codRoteiro ?? 0);

onMounted(() => {
  oradoresAtualizados.value = props.oradores;
  // if(store.roteiroEmEdicao.value){
    WebSocketService.subscribe(topicoOradores.value, (message) => {
      oradoresAtualizados.value = message.oradores;
    });
  // }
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

const atualizarOradores = (sendWebSocketMessage = true) => {
  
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
        @click="atualizarOradores"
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
                @change="() => enviarAtualizacaoExibirOrador(data.item)"
              />
            </template>
            <template #cell(situacaoFalou)="data">
              <BFormCheckbox
                v-model="data.item.isFalou"
                :disabled="true"
                @change="() => enviarAtualizacaoExibirOrador(data.item)"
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
                @change="() => enviarAtualizacaoExibirOrador(data.item)"
              />
            </template>
            <template #cell(situacaoFalou)="data">
              <BFormCheckbox
                v-model="data.item.isFalou"
                :disabled="true"
                @change="() => enviarAtualizacaoExibirOrador(data.item)"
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
  /* Alinha o botão à direita em telas grandes */
  width: 100%;
  /* Garante largura completa */
  margin-bottom: 1rem;
  /* Espaçamento abaixo do botão */
  position: relative;
  /* Para evitar sobreposição */
}

/* Centraliza o botão em telas pequenas */
@media (max-width: 768px) {
  .button-container {
    justify-content: center;
  }
}

/* Estilo do botão para destacar */
.update-button {
  opacity: 0.9;
  transition: opacity 0.3s ease;
}

.update-button:hover {
  opacity: 1;
}

.spinner-border {
  margin-right: 5px; /* Espaçamento entre o spinner e o texto */
}

/* Responsividade das tabelas */
.table-container {
  display: flex;
  flex-direction: column;
  /* Força as tabelas a ficarem empilhadas em telas menores */
}

.table-column {
  flex: 1 1 50%;
  /* Cada coluna ocupa 50% em telas maiores */
  min-width: 300px;
  /* Largura mínima para evitar quebra */
}

@media (max-width: 768px) {
  .table-column {
    flex: 1 1 100%;
    /* Colunas ocupam 100% em telas pequenas */
  }
}
</style>
