<script setup lang="ts">
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {defineModel, onMounted, ref, watch} from 'vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {BTable} from 'bootstrap-vue-next';
import Oradores from '@/views/orador/Oradores.vue';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {useScrollingStore} from '@/stores/useScrollingStore';

export interface ItemProcedimentalProps {
  uuidSecaoRoteiro?: string;
  codRoteiro?: string;
  oradores?: Orador[] | undefined;
  id: string;
  codProposicao?: number;
  tipoListaOrador: TipoListaOrador;
}

export type Reuniao = {
  dataReuniao: string;
  tituloDataToString: string;
};

const props = defineProps<ItemProcedimentalProps>();

const roteiroProcedimental = defineModel<RoteiroProcedimental>({
  required: true,
});

const {enviarMensagemAvancarSlide} = useHandleApresentacao(
  null,
  props.codRoteiro
);

export type ProcedimentalUpdatedMsg = {
  uuidSecaoRoteiro: string;
  valor: string;
};

export interface ItemProcedimentalEmits {
  (event: 'mudancaItemProcedimental', payload: ProcedimentalUpdatedMsg): void;
  (event: 'blur'): void;
  (event: 'atualizarOradores', payload: string): void;
}

const emit = defineEmits<ItemProcedimentalEmits>();

const emitirAtualizacao = (uuidSecaoRoteiro, valor): void => {
  emit('mudancaItemProcedimental', {uuidSecaoRoteiro, valor});
};

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const incluirNomeAutor = (texto: string, nomeAutor: string): string => {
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
    
    if (roteiroProcedimental.value.autores.length > 0) {
      selectableTable.value.selectAllRows();
      onRowSelected("do(a)", true);
    }
  }
};

const onRowSelected = (nomeAutor: string, manterCheckbox = false): void => {
  if (!manterCheckbox) {
    incluirTodos.value = false;
  }
  roteiroProcedimental.value.anuncio.valor = incluirNomeAutor(
    roteiroProcedimental.value.anuncio.valor,
    nomeAutor
  );
  emitirAtualizacao(
    roteiroProcedimental.value.anuncio.uuid,
    roteiroProcedimental.value.anuncio.valor
  );

  roteiroProcedimental.value.encaminhamento.valor = incluirNomeAutor(
    roteiroProcedimental.value.encaminhamento.valor,
    nomeAutor
  );
  emitirAtualizacao(
    roteiroProcedimental.value.encaminhamento.uuid,
    roteiroProcedimental.value.encaminhamento.valor
  );
  roteiroProcedimental.value.votacao.valor = incluirNomeAutor(
    roteiroProcedimental.value.votacao.valor,
    nomeAutor
  );
  emitirAtualizacao(
    roteiroProcedimental.value.votacao.uuid,
    roteiroProcedimental.value.votacao.valor
  );
};

watch(
  () => roteiroProcedimental.value?.autores,
  (novoValor) => {
    if (novoValor.length === 1) {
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
    roteiroProcedimental.value.encaminhamento.valor = incluirNomeAutor(
      roteiroProcedimental.value.encaminhamento.valor,
      nomeAutor
    );
    roteiroProcedimental.value.votacao.valor = incluirNomeAutor(
      roteiroProcedimental.value.votacao.valor,
      nomeAutor
    );
    roteiroProcedimental.value.anuncio.valor = incluirNomeAutor(
      roteiroProcedimental.value.anuncio.valor,
      nomeAutor
    );
  }
});
const {isIdSelected} = useScrollingStore();
</script>
<template>
  <CollapseWrapper
    v-show="roteiroProcedimental.isVisivel"
    :id="id"
    :is-rascunho="false"
    :abrir-collapse="
      uuidSecaoRoteiro?.includes(roteiroProcedimental.uuid) ||
      isIdSelected(roteiroProcedimental.uuid)
    "
    :label="`Requerimento de ${roteiroProcedimental.tipo}`"
  >
    <template #conteudo>
      <div class="collapse-content">
        <SecaoDocumento
          v-show="roteiroProcedimental.anuncio.isVisivel"
          :id="roteiroProcedimental.anuncio.uuid"
          v-model="roteiroProcedimental.anuncio"
          titulo="Anúncio"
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
        <div>    
          <label>
            <label v-if="
              roteiroProcedimental.autores &&
              roteiroProcedimental.autores.length > 1">
              <input type="checkbox" v-model="incluirTodos" @change="incluirTodosAutores" />
              Incluir todos os autores
            </label>
          </label>
          <BTable
            v-show="
              roteiroProcedimental.autores &&
              roteiroProcedimental.autores.length > 1 &&
              roteiroProcedimental.encaminhamento.isVisivel
            "
            ref="selectableTable"
            :items="roteiroProcedimental.autores"
            :selectable="!bloquearSelecaoManual"
            select-mode="single"
            responsive="sm"
            @row-unselected="onRowSelected"
          />
      </div>   
        <SecaoDocumento
          v-show="roteiroProcedimental.encaminhamento.isVisivel"
          :id="roteiroProcedimental.encaminhamento.uuid"
          v-model="roteiroProcedimental.encaminhamento"
          titulo="Encaminhamento"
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

        <Oradores
          class="mt-2"
          :oradores="oradores"
          :is-apresentando="
            uuidSecaoRoteiro === roteiroProcedimental.encaminhamento.uuid
          "
          :tipo-lista-orador="tipoListaOrador"
          :cod-proposicao="codProposicao"
          @atualizar-oradores="(payload) => emit('atualizarOradores', payload)"
        />

        <SecaoDocumento
          v-show="roteiroProcedimental.orientacaoBancada.isVisivel"
          :id="roteiroProcedimental.orientacaoBancada.uuid"
          v-model="roteiroProcedimental.orientacaoBancada"
          :ancora="roteiroProcedimental.orientacaoBancada.uuid"
          titulo="Orientação de Bancada"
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

        <SecaoDocumento
          v-show="roteiroProcedimental.votacao.isVisivel"
          :id="roteiroProcedimental.votacao.uuid"
          v-model="roteiroProcedimental.votacao"
          titulo="Votação"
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
