<script setup lang="ts">
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';

import {
  PosSecaoAvulsaoProposicao,
  RoteiroProposicao,
} from '@/views/ordemDia/types/Proposicao';

export interface RoteiroProposicaoFormProps {
  idSecaoEmApresentacao?: string;
  indexSessao?: number;
  indexSubsessao?: number;
  indexProposicao?: number;
  enableEditTitulo?: boolean;
}

withDefaults(defineProps<RoteiroProposicaoFormProps>(), {
  enableEditTitulo: false,
  idSecaoEmApresentacao: '',
  indexSessao: 0,
  indexSubsessao: 0,
  indexProposicao: 0,
});

const store = useRoteiroStore();

const roteiroProposicao = defineModel<RoteiroProposicao>({required: true});

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const {enviarMensagemAvancarSlide} = useHandleApresentacao(
  store.roteiroEmEdicao
);

export type EditProposicaoMsg = {
  idCampo: string;
  valorCampo: string;
};

export type EditSecaoAvulsaMsg = {
  titulo: string;
  valor: string;
  uuid: string;
  tipoSecao: PosSecaoAvulsaoProposicao;
};

export type RemovSecaoAvulsaMsg = {
  indiceSecao: number;
  uuid: string;
  tipoSecao: PosSecaoAvulsaoProposicao;
};

export interface RoteiroProposicaoEmit {
  (event: 'editando', payload: EditProposicaoMsg): void;
  (event: 'editSecaoAvulsa', payload: EditSecaoAvulsaMsg): void;
  (event: 'novaSecaoAvulsa', payload: EditSecaoAvulsaMsg): void;
  (event: 'removeSecaoAvulsa', payload: RemovSecaoAvulsaMsg): void;
  (event: 'blur'): void;
}

const emit = defineEmits<RoteiroProposicaoEmit>();
</script>

<template>
  <div>
    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA,
          })
      "
    />
    <SecaoDocumento
      v-show="roteiroProposicao.ementa.isVisivel"
      :id="roteiroProposicao.ementa.uuid"
      v-model="roteiroProposicao.ementa"
      :ancora="roteiroProposicao.ementa.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.ementa.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.ementa.uuid)?.emEdicao
      "
      :is-apresentando="idSecaoEmApresentacao === roteiroProposicao.ementa.uuid"
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.ementa.uuid,
            valorCampo: roteiroProposicao.ementa.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.ementa.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <slot name="procedimental-retirada-pauta" />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA,
          })
      "
    />

    <SecaoDocumento
      v-show="roteiroProposicao.parecerDoRelator.isVisivel"
      :id="roteiroProposicao.parecerDoRelator.uuid"
      v-model="roteiroProposicao.parecerDoRelator"
      :ancora="roteiroProposicao.parecerDoRelator.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.parecerDoRelator.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.parecerDoRelator.uuid)
          ?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.parecerDoRelator.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.parecerDoRelator.uuid,
          })
      "
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.parecerDoRelator.uuid,
            valorCampo: roteiroProposicao.parecerDoRelator.valor,
          })
      "
      @blur="emit('blur')"
    />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR,
          })
      "
    />

    <slot name="procedimental-adiamento-discussao" />

    <SecaoDocumento
      v-show="roteiroProposicao.discussao.isVisivel"
      :id="roteiroProposicao.discussao.uuid"
      v-model="roteiroProposicao.discussao"
      :ancora="roteiroProposicao.discussao.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.discussao.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.discussao.uuid)?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.discussao.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.discussao.uuid,
            valorCampo: roteiroProposicao.discussao.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.discussao.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <slot name="oradores-discussao" />
    <slot name="procedimental-encerramento-discussao" />

    <SecaoDocumento
      v-show="roteiroProposicao.encerramentoDiscussao.isVisivel"
      :id="roteiroProposicao.encerramentoDiscussao.uuid"
      v-model="roteiroProposicao.encerramentoDiscussao"
      :ancora="roteiroProposicao.encerramentoDiscussao.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.encerramentoDiscussao.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.encerramentoDiscussao.uuid)
          ?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.encerramentoDiscussao.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.encerramentoDiscussao.uuid,
            valorCampo: roteiroProposicao.encerramentoDiscussao.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.encerramentoDiscussao.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO,
          })
      "
    />

    <!--  TODO: verificar para inclusão apenas quando for comissões.-->
    <!--  <SecaoDocumento-->
    <!--    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'replica'))"-->
    <!--    :id="`proposicao-replica-${proposicao.codProposicao}`"-->
    <!--    :ancora="`proposicao-replica-${proposicao.codProposicao}`"-->
    <!--    titulo="Réplica do Relator"-->
    <!--    :msg-edicao="estadoSecoesOrdemDia-->
    <!--                                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.msgEdicao"-->
    <!--    :em-edicao="estadoSecoesOrdemDia-->
    <!--                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.emEdicao"-->
    <!--    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao-->
    <!--                                    && proposicaoEmApresentacao.campoOrdemDia === 'replica'"-->
    <!--    v-model="roteiroProposicao.replica"-->
    <!--    @keyup="() => emit('editando' , {nomeCampo: 'replica',valorCampo: roteiroProposicao.replica})"-->
    <!--    @blur="emit('blur')"/>-->

    <!--  <SecaoAvulsa-->
    <!--    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"-->
    <!--    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: 'secoesReplica'})"-->
    <!--    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: 'secoesReplica'})"-->
    <!--    v-model="roteiroProposicao.secoesReplica" />-->

    <slot name="procedimental-adiamento-votacao" />

    <SecaoDocumento
      v-show="roteiroProposicao.anuncioVotacao.isVisivel"
      :id="roteiroProposicao.anuncioVotacao.uuid"
      v-model="roteiroProposicao.anuncioVotacao"
      :ancora="roteiroProposicao.anuncioVotacao.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.anuncioVotacao.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.anuncioVotacao.uuid)?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.anuncioVotacao.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.anuncioVotacao.uuid,
            valorCampo: roteiroProposicao.anuncioVotacao.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.anuncioVotacao.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO,
          })
      "
    />

    <SecaoDocumento
      v-show="roteiroProposicao.encaminhamento.isVisivel"
      :id="roteiroProposicao.encaminhamento.uuid"
      v-model="roteiroProposicao.encaminhamento"
      :ancora="roteiroProposicao.encaminhamento.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.encaminhamento.uuid)
          ?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.encaminhamento.uuid)?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.encaminhamento.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.encaminhamento.uuid,
            valorCampo: roteiroProposicao.encaminhamento.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.encaminhamento.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <slot name="oradores-encaminhamento" />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO,
          })
      "
    />

    <slot name="procedimental-votacao-nominal" />

    <SecaoDocumento
      v-show="roteiroProposicao.bancada.isVisivel"
      :id="roteiroProposicao.bancada.uuid"
      v-model="roteiroProposicao.bancada"
      :ancora="roteiroProposicao.bancada.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.bancada.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.bancada.uuid)?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.bancada.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.bancada.uuid,
            valorCampo: roteiroProposicao.bancada.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.bancada.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_BANCADA
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA,
          })
      "
    />

    <SecaoDocumento
      v-show="roteiroProposicao.votacao.isVisivel"
      :id="roteiroProposicao.votacao.uuid"
      v-model="roteiroProposicao.votacao"
      :ancora="roteiroProposicao.votacao.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.votacao.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.votacao.uuid)?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.votacao.uuid
      "
      :is-votacao="true"
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.votacao.uuid,
            valorCampo: roteiroProposicao.votacao.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.votacao.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_VOTACAO
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO,
          })
      "
    />

    <slot name="procedimental-votacao-nominal-destaques" />

    <slot name="procedimental-destaques" />

    <slot name="procedimental-quebra-intersticio" />

    <SecaoDocumento
      v-show="roteiroProposicao.redacaoFinal.isVisivel"
      :id="roteiroProposicao.redacaoFinal.uuid"
      v-model="roteiroProposicao.redacaoFinal"
      :ancora="roteiroProposicao.redacaoFinal.uuid"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.redacaoFinal.uuid)?.msgEdicao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroProposicao.redacaoFinal.uuid)?.emEdicao
      "
      :is-apresentando="
        idSecaoEmApresentacao === roteiroProposicao.redacaoFinal.uuid
      "
      :titulo-editavel="enableEditTitulo"
      @keyup="
        () =>
          emit('editando', {
            idCampo: roteiroProposicao.redacaoFinal.uuid,
            valorCampo: roteiroProposicao.redacaoFinal.valor,
          })
      "
      @apresentar-secao="
        () =>
          enviarMensagemAvancarSlide({
            uuidSecaoRoteiro: roteiroProposicao.redacaoFinal.uuid,
          })
      "
      @blur="emit('blur')"
    />

    <SecaoAvulsa
      v-model="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL
        ]
      "
      :uuid-elemento-pai="roteiroProposicao.uuid"
      @keyup="
        (secao) =>
          emit('editSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL,
          })
      "
      @nova-secao="
        (secao) =>
          emit('novaSecaoAvulsa', {
            uuid: secao.uuid,
            titulo: secao.titulo,
            valor: secao.valor,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL,
          })
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('removeSecaoAvulsa', {
            indiceSecao: indiceSecao,
            uuid,
            tipoSecao: PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL,
          })
      "
    />
  </div>
</template>

<style scoped></style>
