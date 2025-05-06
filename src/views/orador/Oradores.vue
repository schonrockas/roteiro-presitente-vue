<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue';
import {BFormCheckbox, BTable} from 'bootstrap-vue-next';
import axios from '@/plugins/axios';
import {Orador} from '@/views/orador/types/Orador';
import {TipoListaOrador} from './types/Orador';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import pako from 'pako';
import {useServiceStatus} from '../roteiro/composables/UseServiceStatus';

export interface OradoresProps {
  oradores: Orador[] | undefined;
  isApresentando?: boolean;
  isDestaques?: boolean;
  labelDestaque?: string;
  codProposicao: number;
  tipoListaOrador: TipoListaOrador;
}

const {isServiceDown} = useServiceStatus();

const props = withDefaults(defineProps<OradoresProps>(), {
  isApresentando: false,
  labelDestaque: 'Destaque',
  isDestaques: false,
});

const fields = [
  {key: 'nomeOradorFormatado', label: 'Oradores'},
  {
    key: 'situacaoChamado',
    label: 'Chamado?',
    thClass: 'text-center',
    tdClass: 'text-center',
  },
  {
    key: 'situacaoFalou',
    label: 'Falou?',
    thClass: 'text-center',
    tdClass: 'text-center',
  },
];

const oradoresAtualizados = ref<Orador[] | undefined>(props.oradores);
const isUpdating = ref(false);

onMounted(() => {
  oradoresAtualizados.value = props.oradores;
});

watch(
  () => props.oradores,
  (newValue) => {
    oradoresAtualizados.value = newValue;
  }
);

export interface OradoresEmits {
  (event: 'atualizarOradores', payload: string): void;
}

const emit = defineEmits<OradoresEmits>();

const oradoresAFavor = computed(() => {
  if (!oradoresAtualizados.value) {
    return [];
  }
  return oradoresAtualizados.value.filter(
    (orador) => orador.indFavoravelProposicao
  );
});

const oradoresContrarios = computed(() => {
  if (!oradoresAtualizados.value) {
    return [];
  }
  return oradoresAtualizados.value.filter(
    (orador) => !orador.indFavoravelProposicao
  );
});

const {usuarioLogado} = useUsuarioStore();

const atualizarOradores = (): void => {
  if (isServiceDown.value) {
    return;
  }
  isUpdating.value = true;

  if (!props.tipoListaOrador) {
    isUpdating.value = false;
    return;
  }

  axios
    .get(
      `/v1/oradores/orgao/${usuarioLogado?.getPerfilAtivo()}/tipoLista/
      ${Object.values(TipoListaOrador).indexOf(props.tipoListaOrador)}/proposicao/${props.codProposicao}`
    )
    .then(({data}) => {
      if (props.isDestaques) {
        const destaque = props.labelDestaque?.split(' - ')[0];
        data = data.filter((orador: Orador) => {
          return orador.nomeDestaque === destaque;
        });
      }
      oradoresAtualizados.value = data;
      if (oradoresAtualizados.value) {
        const jsonData = JSON.stringify(data);
        const compressedData = pako.deflate(jsonData);
        const base64Data = btoa(String.fromCharCode(...compressedData));
        emit('atualizarOradores', base64Data);
      }
    })
    .catch((error) => {
      console.error('Erro ao atualizar oradores:', error);
    })
    .finally(() => {
      isUpdating.value = false;
    });
};

let intervalId: ReturnType<typeof setInterval>;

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
onUnmounted(() => {
  if (intervalId) clearInterval(intervalId);
});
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
