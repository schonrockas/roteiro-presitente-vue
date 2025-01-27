<script setup lang="ts">
import {defineModel} from 'vue';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import Oradores from '@/views/orador/Oradores.vue';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {Orador, TipoListaOrador} from '@/views/orador/types/Orador';
import {useScrollingStore} from '@/stores/useScrollingStore';

export interface DestaquesProps {
  uuidSecaoRoteiroEmApresentacao?: string;
  oradores?: Orador[];
  codRoteiro: number;
  codProposicao: number;
}

const props = defineProps<DestaquesProps>();

const destaques = defineModel<RoteiroProcedimental[]>({required: true});

export type DestaqueUpdateMsg = {
  indexProcedimental: number;
  uuid: string;
  valor: string;
};

export interface DestaquesEmits {
  (event: 'mudancaItemProcedimental', payload: DestaqueUpdateMsg): void;
  (event: 'blur'): void;
  (event: 'atualizarOradores', payload: Orador[]): void;
  (event: 'apresentarSecao', payload: {uuidSecaoRoteiro: string}): void;
}

const emit = defineEmits<DestaquesEmits>();

const emitirAtualizacao = (indexProcedimental, uuid, valor): void => {
  emit('mudancaItemProcedimental', {indexProcedimental, uuid, valor});
};

const emitirAvancarSlide = (uuidSecaoRoteiro: string): void => {
  emit('apresentarSecao', {uuidSecaoRoteiro});
};

const obterOradoresDoDestaque = (labelDestaque: string): Orador[] => {
  if (props.oradores && props.oradores.length > 0) {
    return props.oradores.filter((orador) =>
      labelDestaque.includes(orador.nomeDestaque)
    );
  }
  return [];
};

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const {isIdSelected} = useScrollingStore();
</script>

<template>
  <CollapseWrapper
    v-for="(destaqueRoteiro, index) in destaques"
    v-show="destaqueRoteiro.isVisivel"
    :id="destaqueRoteiro.uuid"
    :key="destaqueRoteiro.uuid"
    :collapse-id="destaqueRoteiro.uuid"
    :is-rascunho="false"
    :abrir-collapse="
      uuidSecaoRoteiroEmApresentacao?.includes(destaqueRoteiro.uuid) ||
      isIdSelected(destaqueRoteiro.uuid)
    "
    :label="`${destaqueRoteiro.titulo}`"
  >
    <template #conteudo>
      <div class="collapse-content">
        <SecaoDocumento
          v-show="destaqueRoteiro.anuncio.isVisivel"
          :id="destaqueRoteiro.anuncio.uuid"
          v-model="destaqueRoteiro.anuncio"
          titulo="Anúncio"
          :is-apresentando="
            uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.anuncio.uuid
          "
          :msg-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.anuncio.uuid)?.msgEdicao
          "
          :em-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.anuncio.uuid)?.emEdicao
          "
          @keyup="
            () =>
              emitirAtualizacao(
                index,
                destaqueRoteiro.anuncio.uuid,
                destaqueRoteiro.anuncio.valor
              )
          "
          @apresentar-secao="
            () => emitirAvancarSlide(destaqueRoteiro.anuncio.uuid)
          "
          @blur="emit('blur')"
        />

        <SecaoDocumento
          v-show="destaqueRoteiro.encaminhamento.isVisivel"
          :id="destaqueRoteiro.encaminhamento.uuid"
          v-model="destaqueRoteiro.encaminhamento"
          titulo="Encaminhamento"
          :is-apresentando="
            uuidSecaoRoteiroEmApresentacao ===
            destaqueRoteiro.encaminhamento.uuid
          "
          :msg-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.encaminhamento.uuid)
              ?.msgEdicao
          "
          :em-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.encaminhamento.uuid)
              ?.emEdicao
          "
          @keyup="
            () =>
              emitirAtualizacao(
                index,
                destaqueRoteiro.encaminhamento.uuid,
                destaqueRoteiro.encaminhamento.valor
              )
          "
          @apresentar-secao="
            () => emitirAvancarSlide(destaqueRoteiro.encaminhamento.uuid)
          "
          @blur="emit('blur')"
        />

        <Oradores
          class="mt-2"
          :oradores="obterOradoresDoDestaque(destaqueRoteiro.titulo)"
          :is-apresentando="
            uuidSecaoRoteiroEmApresentacao ===
            destaqueRoteiro.encaminhamento.uuid
          "
          :is-destaques="true"
          :label-destaque="destaqueRoteiro.titulo"
          :tipo-lista-orador="TipoListaOrador.DESTAQUES"
          :cod-proposicao="codProposicao"
          @atualizar-oradores="(payload) => emit('atualizarOradores', payload)"
        />

        <SecaoDocumento
          v-show="destaqueRoteiro.orientacaoBancada.isVisivel"
          :id="destaqueRoteiro.orientacaoBancada.uuid"
          v-model="destaqueRoteiro.orientacaoBancada"
          titulo="Orientação de Bancada"
          :is-apresentando="
            uuidSecaoRoteiroEmApresentacao ===
            destaqueRoteiro.orientacaoBancada.uuid
          "
          :msg-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.orientacaoBancada.uuid)
              ?.msgEdicao
          "
          :em-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.orientacaoBancada.uuid)
              ?.emEdicao
          "
          @keyup="
            () =>
              emitirAtualizacao(
                index,
                destaqueRoteiro.orientacaoBancada.uuid,
                destaqueRoteiro.orientacaoBancada.valor
              )
          "
          @apresentar-secao="
            () => emitirAvancarSlide(destaqueRoteiro.orientacaoBancada.uuid)
          "
          @blur="emit('blur')"
        />

        <SecaoDocumento
          v-show="destaqueRoteiro.votacao.isVisivel"
          :id="destaqueRoteiro.votacao.uuid"
          v-model="destaqueRoteiro.votacao"
          titulo="Votação"
          :is-apresentando="
            uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.votacao.uuid
          "
          :msg-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.votacao.uuid)?.msgEdicao
          "
          :em-edicao="
            estadoSecoesRoteiro.get(destaqueRoteiro.votacao.uuid)?.emEdicao
          "
          @keyup="
            () =>
              emitirAtualizacao(
                index,
                destaqueRoteiro.votacao.uuid,
                destaqueRoteiro.votacao.valor
              )
          "
          @apresentar-secao="
            () => emitirAvancarSlide(destaqueRoteiro.votacao.uuid)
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
