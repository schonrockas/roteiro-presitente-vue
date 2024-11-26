<script setup lang="ts">

import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import {CamposRoteiroProposicao, PosSecaoAvulsaoProposicao, Proposicao} from '@/views/ordemDia/types/Proposicao';

export interface RoteiroProposicaoFormProps {
  idSecaoEmApresentacao?: string,
  indexSessao?: number,
  indexSubsessao?: number,
  indexProposicao?: number
}

const props = defineProps<RoteiroProposicaoFormProps>();

const store = useRoteiroStore();

const proposicao = defineModel<Proposicao>({required:true});

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

export type EditProposicaoMsg = {
  nomeCampo: CamposRoteiroProposicao,
  valorCampo: string
}

export type EditSecaoAvulsaMsg = {
  titulo: string,
  valor: string,
  uuid: string,
  tipoSecao: PosSecaoAvulsaoProposicao
}

export type RemovSecaoAvulsaMsg = {
  indiceSecao: number,
  tipoSecao: PosSecaoAvulsaoProposicao
}

export interface RoteiroProposicaoEmit {
  (event: 'editando', payload: EditProposicaoMsg) : void;
  (event: 'editSecaoAvulsa', payload: EditSecaoAvulsaMsg) : void;
  (event: 'removeSecaoAvulsa', payload: RemovSecaoAvulsaMsg) : void;
  (event: 'blur') : void;
}

const emit = defineEmits<RoteiroProposicaoEmit>();

</script>

<template>
<div>
  <SecaoDocumento
    v-show="proposicao.roteiro.ementa.isVisivel"
    :id="proposicao.roteiro.ementa.uuid"
    :ancora="proposicao.roteiro.ementa.uuid"
    titulo="Ementa"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.ementa.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.ementa.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.ementa.uuid"
    v-model="proposicao.roteiro.ementa.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'ementa', valorCampo: proposicao.roteiro.ementa.valor})"
    @blur="emit('blur')"/>

  <slot name="procedimental-retirada-pauta"></slot>


  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]" />

  <SecaoDocumento
    v-show="proposicao.roteiro.parecerDoRelator.isVisivel"
    :id="proposicao.roteiro.parecerDoRelator.uuid"
    :ancora="proposicao.roteiro.parecerDoRelator.uuid"
    titulo="Leitura do Parecer"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.parecerDoRelator.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.parecerDoRelator.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.parecerDoRelator.uuid"
    v-model="proposicao.roteiro.parecerDoRelator.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'parecerDoRelator',valorCampo: proposicao.roteiro.parecerDoRelator.valor})"
    @blur="emit('blur')"/>

  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR]" />

  <slot name="procedimental-adiamento-discussao"></slot>


  <SecaoDocumento
    v-show="proposicao.roteiro.discussao.isVisivel"
    :id="proposicao.roteiro.discussao.uuid"
    :ancora="proposicao.roteiro.discussao.uuid"
    titulo="Discussão"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.discussao.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.discussao.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.discussao.uuid"
    v-model="proposicao.roteiro.discussao.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'discussao',valorCampo: proposicao.roteiro.discussao.valor})"
    @blur="emit('blur')" />

  <slot name="oradores-discussao"></slot>

  <SecaoDocumento
    v-show="proposicao.roteiro.discussao.isVisivel"
    :id="proposicao.roteiro.encerramentoDiscussao.uuid"
    :ancora="proposicao.roteiro.encerramentoDiscussao.uuid"
    titulo="Discussão (encerramento)"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.encerramentoDiscussao.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.encerramentoDiscussao.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.discussao.uuid"
    v-model="proposicao.roteiro.encerramentoDiscussao.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'encerramentoDiscussao',valorCampo: proposicao.roteiro.encerramentoDiscussao.valor})"
    @blur="emit('blur')" />


  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO]" />

  <slot name="procedimental-encerramento-discussao"></slot>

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
<!--    v-model="proposicao.roteiro.replica"-->
<!--    @keyup="() => emit('editando' , {nomeCampo: 'replica',valorCampo: proposicao.roteiro.replica})"-->
<!--    @blur="emit('blur')"/>-->

<!--  <SecaoAvulsa-->
<!--    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"-->
<!--    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: 'secoesReplica'})"-->
<!--    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: 'secoesReplica'})"-->
<!--    v-model="proposicao.roteiro.secoesReplica" />-->

  <slot name="procedimental-adiamento-votacao"></slot>

  <SecaoDocumento
    v-show="proposicao.roteiro.anuncioVotacao.isVisivel"
    :id="proposicao.roteiro.anuncioVotacao.uuid"
    :ancora="proposicao.roteiro.anuncioVotacao.uuid"
    titulo="Anúncio da Votação"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.anuncioVotacao.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.anuncioVotacao.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.anuncioVotacao.uuid"
    v-model="proposicao.roteiro.anuncioVotacao.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'anuncioVotacao',valorCampo: proposicao.roteiro.anuncioVotacao.valor})"
    @blur="emit('blur')"/>


  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO]" />

  <SecaoDocumento
    v-show="proposicao.roteiro.encaminhamento.isVisivel"
    :id="proposicao.roteiro.encaminhamento.uuid"
    :ancora="proposicao.roteiro.encaminhamento.uuid"
    titulo="Encaminhamento"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.encaminhamento.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.encaminhamento.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.encaminhamento.uuid"
    v-model="proposicao.roteiro.encaminhamento.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'encaminhamento',valorCampo: proposicao.roteiro.encaminhamento.valor})"
    @blur="emit('blur')"/>

  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO]" />

  <slot name="oradores-encaminhamento"></slot>

  <slot name="procedimental-votacao-nominal"></slot>

  <SecaoDocumento
    v-show="proposicao.roteiro.bancada.isVisivel"
    :id="proposicao.roteiro.bancada.uuid"
    :ancora="proposicao.roteiro.bancada.uuid"
    titulo="Orientação de bancada"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.bancada.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.bancada.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.bancada.uuid"
    v-model="proposicao.roteiro.bancada.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'bancada',valorCampo: proposicao.roteiro.bancada.valor})"
    @blur="emit('blur')" />

  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_BANCADA]" />

  <SecaoDocumento
    v-show="proposicao.roteiro.votacao.isVisivel"
    :id="proposicao.roteiro.votacao.uuid"
    :ancora="proposicao.roteiro.votacao.uuid"
    titulo="Votação"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.votacao.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.votacao.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.votacao.uuid"
    :is-votacao="true"
    v-model="proposicao.roteiro.votacao.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'votacao',valorCampo: proposicao.roteiro.votacao.valor})"
    @blur="emit('blur')"/>


  <SecaoAvulsa
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO})"
    :uuid-elemento-pai="proposicao.roteiro.uuid"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_VOTACAO]" />

  <slot name="procedimental-votacao-nominal-destaques"></slot>

  <slot name="procedimental-destaques"></slot>



  <SecaoDocumento
    v-show="proposicao.roteiro.redacaoFinal.isVisivel"
    :id="proposicao.roteiro.redacaoFinal.uuid"
    :ancora="proposicao.roteiro.redacaoFinal.uuid"
    titulo="Redação Final"
    :msg-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.redacaoFinal.uuid)?.msgEdicao"
    :em-edicao="estadoSecoesRoteiro.get(proposicao.roteiro.redacaoFinal.uuid)?.emEdicao"
    :is-apresentando="idSecaoEmApresentacao === proposicao.roteiro.redacaoFinal.uuid"
    v-model="proposicao.roteiro.redacaoFinal.valor"
    @keyup="() => emit('editando' , {nomeCampo: 'redacaoFinal',valorCampo: proposicao.roteiro.redacaoFinal.valor})"
    @blur="emit('blur')"/>

</div>
</template>

<style scoped>

</style>