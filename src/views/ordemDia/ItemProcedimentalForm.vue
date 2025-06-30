<script setup lang="ts">
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {BTable} from 'bootstrap-vue-next';
import Oradores from '@/views/orador/Oradores.vue';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {onMounted, ref, watch} from 'vue';
import {
  PROCEDURAL_PLACEHOLDER_VALUES,
} from '@/views/modelos/domain/ProcedimentalPlaceholders';

export interface ItemProcedimentalFormProps {
  uuidSecaoRoteiro?: string;
  codRoteiro?: string;
  oradores?: Orador[] | undefined;
  codProposicao?: number;
  tipoListaOrador?: TipoListaOrador;
  isModelo?: boolean;
  showOradores?: boolean;
  showAutorSelection?: boolean;
}

export type ProcedimentalUpdatedMsg = {
  uuidSecaoRoteiro: string;
  valor: string;
};

export interface ItemProcedimentalFormEmits {
  (event: 'mudancaItemProcedimental', payload: ProcedimentalUpdatedMsg): void;
  (event: 'blur'): void;
  (event: 'atualizarOradores', payload: string): void;
}

const props = withDefaults(defineProps<ItemProcedimentalFormProps>(), {
  isModelo: false,
  showOradores: true,
  showAutorSelection: true,
  tipoListaOrador: TipoListaOrador.ENCAMINHAMENTO,
});

const roteiroProcedimental = defineModel<RoteiroProcedimental>({
  required: true,
});

const emit = defineEmits<ItemProcedimentalFormEmits>();

const {enviarMensagemAvancarSlide} = useHandleApresentacao(
  null,
  props.codRoteiro
);

const emitirAtualizacao = (uuidSecaoRoteiro: string, valor: string): void => {
  emit('mudancaItemProcedimental', {uuidSecaoRoteiro, valor});
};

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const incluirNomeAutor = (texto: string, nomeAutor: string): string => {
  // Handle ${autores} placeholder replacement
  const replaceAutoresValue = `Autores: ${nomeAutor}`;

  if (texto.includes(PROCEDURAL_PLACEHOLDER_VALUES.autores)) {
    return texto.replace(PROCEDURAL_PLACEHOLDER_VALUES.autores, replaceAutoresValue);
  }

  // Handle existing "Autores: " prefix replacement
  const regexAutores = /Autores:\s+([^\n\r]*)/g;
  if (regexAutores.test(texto)) {
    return texto.replace(regexAutores, replaceAutoresValue);
  }

  // Handle existing patterns (do(a) and Autor:)
  const regexLocalAutor = /(do\(a\)|Autor:)\s+([^\s]+(?:\s+[^\s]+)*)/g;

  return texto.replace(regexLocalAutor, (match, p1, p2) => {
    if (p2 !== nomeAutor) {
      return `${p1} ${nomeAutor}`;
    }
    return match;
  });
};

const incluirTodos = ref(false);
const selectableTable = ref<InstanceType<typeof BTable> | null>(null);
const bloquearSelecaoManual = ref(false);

const incluirTodosAutores = (): void => {
  if (incluirTodos.value && roteiroProcedimental.value.autores) {
    bloquearSelecaoManual.value = true;

    const todosAutores = roteiroProcedimental.value.autores
      .map(autor => `<li>${autor}</li>`)
      .join('');

    const listaAutores = `<ul>${todosAutores}</ul>`;

    onRowSelected(listaAutores, true);

  } else {
    bloquearSelecaoManual.value = false;

    if (roteiroProcedimental.value.autores?.length > 0) {
      selectableTable.value?.selectAllRows();
      onRowSelected("do(a)", true);
    }
  }
};

const onRowSelected = (nomeAutor: string, manterCheckbox = false): void => {
  if (!manterCheckbox) {
    incluirTodos.value = false;
  }

  if (roteiroProcedimental.value.anuncio) {
    roteiroProcedimental.value.anuncio.valor = incluirNomeAutor(
      roteiroProcedimental.value.anuncio.valor,
      nomeAutor
    );
    emitirAtualizacao(
      roteiroProcedimental.value.anuncio.uuid,
      roteiroProcedimental.value.anuncio.valor
    );
  }

  if (roteiroProcedimental.value.encaminhamento) {
    roteiroProcedimental.value.encaminhamento.valor = incluirNomeAutor(
      roteiroProcedimental.value.encaminhamento.valor,
      nomeAutor
    );
    emitirAtualizacao(
      roteiroProcedimental.value.encaminhamento.uuid,
      roteiroProcedimental.value.encaminhamento.valor
    );
  }

  if (roteiroProcedimental.value.votacao) {
    roteiroProcedimental.value.votacao.valor = incluirNomeAutor(
      roteiroProcedimental.value.votacao.valor,
      nomeAutor
    );
    emitirAtualizacao(
      roteiroProcedimental.value.votacao.uuid,
      roteiroProcedimental.value.votacao.valor
    );
  }
};

watch(
  () => roteiroProcedimental.value?.autores,
  (novoValor) => {
    if (novoValor?.length === 1) {
      onRowSelected(roteiroProcedimental.value.autores[0]);
    }
  }
);

onMounted(() => {
  if (
    roteiroProcedimental.value.autores &&
    roteiroProcedimental.value.autores.length === 1
  ) {
    const nomeAutor = roteiroProcedimental.value.autores[0];

    if (roteiroProcedimental.value.encaminhamento) {
      roteiroProcedimental.value.encaminhamento.valor = incluirNomeAutor(
        roteiroProcedimental.value.encaminhamento.valor,
        nomeAutor
      );
    }

    if (roteiroProcedimental.value.votacao) {
      roteiroProcedimental.value.votacao.valor = incluirNomeAutor(
        roteiroProcedimental.value.votacao.valor,
        nomeAutor
      );
    }

    if (roteiroProcedimental.value.anuncio) {
      roteiroProcedimental.value.anuncio.valor = incluirNomeAutor(
        roteiroProcedimental.value.anuncio.valor,
        nomeAutor
      );
    }
  }
});
</script>

<template>
  <div class="item-procedimental-form">

    <div
      v-if="showAutorSelection && !isModelo && roteiroProcedimental.autores.length > 1"
      class="author-selection-section"
    >
      <label
        v-if="
          roteiroProcedimental.autores &&
          roteiroProcedimental.autores.length > 1
        "
      >
        <input
          v-model="incluirTodos"
          type="checkbox"
          @change="incluirTodosAutores"
        >
        Incluir todos os autores
      </label>

      <BTable
        v-show="
          roteiroProcedimental.autores &&
          roteiroProcedimental.autores.length > 1 &&
          roteiroProcedimental.encaminhamento?.isVisivel
        "
        ref="selectableTable"
        :items="roteiroProcedimental.autores"
        :selectable="!bloquearSelecaoManual"
        select-mode="single"
        responsive="sm"
        @row-unselected="onRowSelected"
      />
    </div>
    <!-- Anúncio Section -->
    <SecaoDocumento
      v-if="roteiroProcedimental.anuncio"
      v-show="roteiroProcedimental.anuncio.isVisivel"
      :id="roteiroProcedimental.anuncio.uuid"
      v-model="roteiroProcedimental.anuncio"
      titulo="Anúncio"
      :titulo-editavel="isModelo"
      :is-apresentando="
        uuidSecaoRoteiro === roteiroProcedimental.anuncio.uuid
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.anuncio.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.anuncio.uuid)?.emEdicao
      "
      @keyup="
        () =>
          emitirAtualizacao(
            roteiroProcedimental.anuncio.uuid,
            roteiroProcedimental.anuncio.valor
          )
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProcedimental.anuncio.uuid,
          })
      "
      @blur="emit('blur')"
    />




    <!-- Encaminhamento Section -->
    <SecaoDocumento
      v-if="roteiroProcedimental.encaminhamento"
      v-show="roteiroProcedimental.encaminhamento.isVisivel"
      :id="roteiroProcedimental.encaminhamento.uuid"
      v-model="roteiroProcedimental.encaminhamento"
      titulo="Encaminhamento"
      :titulo-editavel="isModelo"
      :is-apresentando="
        uuidSecaoRoteiro === roteiroProcedimental.encaminhamento.uuid
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.encaminhamento.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.encaminhamento.uuid)
          ?.emEdicao
      "
      @keyup="
        () =>
          emitirAtualizacao(
            roteiroProcedimental.encaminhamento.uuid,
            roteiroProcedimental.encaminhamento.valor
          )
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProcedimental.encaminhamento.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <!-- Oradores Section -->
    <Oradores
      v-if="showOradores && !isModelo"
      class="mt-2"
      :oradores="oradores"
      :is-apresentando="
        uuidSecaoRoteiro === roteiroProcedimental.encaminhamento?.uuid
      "
      :tipo-lista-orador="tipoListaOrador"
      :cod-proposicao="codProposicao"
      @atualizar-oradores="(payload) => emit('atualizarOradores', payload)"
    />

    <!-- Orientação de Bancada Section -->
    <SecaoDocumento
      v-if="roteiroProcedimental.orientacaoBancada"
      v-show="roteiroProcedimental.orientacaoBancada.isVisivel"
      :id="roteiroProcedimental.orientacaoBancada.uuid"
      v-model="roteiroProcedimental.orientacaoBancada"
      :ancora="roteiroProcedimental.orientacaoBancada.uuid"
      titulo="Orientação de Bancada"
      :titulo-editavel="isModelo"
      :is-apresentando="
        uuidSecaoRoteiro === roteiroProcedimental.orientacaoBancada.uuid
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.orientacaoBancada.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.orientacaoBancada.uuid)
          ?.emEdicao
      "
      @keyup="
        () =>
          emitirAtualizacao(
            roteiroProcedimental.orientacaoBancada.uuid,
            roteiroProcedimental.orientacaoBancada.valor
          )
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProcedimental.orientacaoBancada.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <!-- Votação Section -->
    <SecaoDocumento
      v-if="roteiroProcedimental.votacao"
      v-show="roteiroProcedimental.votacao.isVisivel"
      :id="roteiroProcedimental.votacao.uuid"
      v-model="roteiroProcedimental.votacao"
      titulo="Votação"
      :titulo-editavel="isModelo"
      :is-votacao="true"
      :is-apresentando="
        uuidSecaoRoteiro === roteiroProcedimental.votacao.uuid
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.votacao.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProcedimental.votacao.uuid)?.emEdicao
      "
      @keyup="
        () =>
          emitirAtualizacao(
            roteiroProcedimental.votacao.uuid,
            roteiroProcedimental.votacao.valor
          )
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProcedimental.votacao.uuid,
          })
      "
      @blur="emit('blur')"
    />
  </div>
</template>

<style scoped>
.item-procedimental-form {
  width: 100%;
}

.author-selection-section {
  margin: 1rem 0;
  padding: 0.75rem;
  background-color: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #dee2e6;
}

.author-selection-section label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  color: #495057;
  margin-bottom: 0.75rem;
}

.author-selection-section input[type="checkbox"] {
  margin: 0;
}
</style>
