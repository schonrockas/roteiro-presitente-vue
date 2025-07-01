<script setup lang="ts">
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {RoteiroDestaques} from '@/views/ordemDia/types/Procedimental';
import {Orador} from '@/views/orador/types/Orador';

export interface DestaqueFormProps {
  uuidSecaoRoteiroEmApresentacao?: string;
  oradores?: Orador[];
  codRoteiro?: string;
  codProposicao?: number;
  index: number;
  isModelo?: boolean;
}

const props = withDefaults(defineProps<DestaqueFormProps>(), {
  uuidSecaoRoteiroEmApresentacao: '',
  oradores: () => [],
  codRoteiro: '',
  codProposicao: 0,
  isModelo: false,
});

export type DestaqueUpdateMsg = {
  indexProcedimental: number;
  uuid: string;
  valor: string;
};

export interface DestaqueFormEmits {
  (event: 'mudancaItemProcedimental', payload: DestaqueUpdateMsg): void;
  (event: 'blur'): void;
  (event: 'atualizarOradores', payload: string): void;
  (event: 'apresentarSecao', payload: {uuidSecaoRoteiro: string}): void;
}


const destaqueRoteiro = defineModel<RoteiroDestaques>({
  required: true,
});

const emit = defineEmits<DestaqueFormEmits>();

const emitirAtualizacao = (uuid: string, valor: string): void => {
  emit('mudancaItemProcedimental', {
    indexProcedimental: props.index,
    uuid,
    valor
  });
};

const emitirAvancarSlide = (uuidSecaoRoteiro: string): void => {
  emit('apresentarSecao', {uuidSecaoRoteiro});
};

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();
</script>

<template>
  <div class="destaque-form">
    <!-- Anúncio Section -->
    <SecaoDocumento
      v-if="destaqueRoteiro.votacaoNominal"
      v-show="destaqueRoteiro.votacaoNominal.isVisivel"
      :id="destaqueRoteiro.votacaoNominal.uuid"
      v-model="destaqueRoteiro.votacaoNominal"
      titulo="Anúncio"
      :is-apresentando="
        uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.votacaoNominal.uuid
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(destaqueRoteiro.votacaoNominal.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(destaqueRoteiro.votacaoNominal.uuid)?.emEdicao
      "
      :titulo-editavel="isModelo"
      @keyup="
        () =>
          emitirAtualizacao(
            destaqueRoteiro.votacaoNominal.uuid,
            destaqueRoteiro.votacaoNominal.valor
          )
      "
      @apresentar-secao="
        () => emitirAvancarSlide(destaqueRoteiro.votacaoNominal.uuid)
      "
      @blur="emit('blur')"
    />

    <!-- Conteúdo Section -->
    <SecaoDocumento
      v-if="destaqueRoteiro.conteudo"
      v-show="destaqueRoteiro.conteudo.isVisivel"
      :id="destaqueRoteiro.conteudo.uuid"
      v-model="destaqueRoteiro.conteudo"
      titulo="Conteúdo"
      :is-apresentando="
        uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.conteudo.uuid
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(destaqueRoteiro.conteudo.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(destaqueRoteiro.conteudo.uuid)?.emEdicao
      "
      :titulo-editavel="isModelo"
      @keyup="
        () =>
          emitirAtualizacao(
            destaqueRoteiro.conteudo.uuid,
            destaqueRoteiro.conteudo.valor
          )
      "
      @apresentar-secao="
        () => emitirAvancarSlide(destaqueRoteiro.conteudo.uuid)
      "
      @blur="emit('blur')"
    />

    <!-- Commented Oradores Section - keeping the original comment for reference -->
    <!--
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
    -->

    <!-- Votação Section -->
    <SecaoDocumento
      v-if="destaqueRoteiro.votacao"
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
      :is-votacao="true"
      :titulo-editavel="isModelo"
      @keyup="
        () =>
          emitirAtualizacao(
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

<style scoped>
.destaque-form {
  width: 100%;
}
</style>
