<script setup lang="ts">

import IndexingUtils from '@/utils/indexing';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {ProposicaoEmApresentacao} from '@/composables/useHandleApresentacao';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import {Proposicao} from '@/views/ordemDia/models/Proposicao';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';
import {PosSecaoAvulsaoProposicao} from '@/models/roteiro';

export interface RoteiroProposicaoProps {
  proposicaoEmApresentacao?: ProposicaoEmApresentacao,
  indexSessao?: number,
  indexSubsessao?: number,
  indexProposicao?: number
}

const props = defineProps<RoteiroProposicaoProps>();

const store = useRoteiroStore();

const proposicao = defineModel<Proposicao>({required:true});

const {estadoSecoesOrdemDia} = useEstadoEdicaoSimultanea();

export type EditProposicaoMsg = {
  nomeCampo: string,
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
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'ementa'))"
    :id="`proposicao-ementa-${proposicao.codProposicao}`"
    :ancora="`proposicao-ementa-${proposicao.codProposicao}`"
    titulo="Ementa"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('ementa')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('ementa')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia === 'ementa'"
    v-model="proposicao.roteiro.ementa"
    @keyup="() => emit('editando' , {nomeCampo: 'ementa',valorCampo: proposicao.roteiro.ementa})"
    @blur="emit('blur')"/>

  <slot name="procedimental-retirada-pauta"></slot>


  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_EMENTA})"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]" />

  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'parecerDoRelator'))"
    :id="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"
    :ancora="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"
    titulo="Leitura do Parecer"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia === 'parecerDoRelator'"
    v-model="proposicao.roteiro.parecerDoRelator"
    @keyup="() => emit('editando' , {nomeCampo: 'parecerDoRelator',valorCampo: proposicao.roteiro.parecerDoRelator})"
    @blur="emit('blur')"/>

  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR})"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR]" />

  <slot name="procedimental-adiamento-discussao"></slot>


  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'discussao'))"
    :id="`proposicao-discussao-${proposicao.codProposicao}`"
    :ancora="`proposicao-discussao-${proposicao.codProposicao}`"
    titulo="Discussão"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
    v-model="proposicao.roteiro.discussao"
    @keyup="() => emit('editando' , {nomeCampo: 'discussao',valorCampo: proposicao.roteiro.discussao})"
    @blur="emit('blur')" />

  <slot name="oradores-discussao"></slot>

  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'discussao'))"
    :id="`encerramento-discussao-${proposicao.codProposicao}`"
    :ancora="`proposicao-encerramento-discussao-${proposicao.codProposicao}`"
    titulo="Discussão (encerramento)"
    :msg-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('encerramentoDiscussao')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('encerramentoDiscussao')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                    && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
    v-model="proposicao.roteiro.encerramentoDiscussao"
    @keyup="() => emit('editando' , {nomeCampo: 'encerramentoDiscussao',valorCampo: proposicao.roteiro.encerramentoDiscussao})"
    @blur="emit('blur')" />


  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO})"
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
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'anuncioVotacao'))"
    :id="`proposicao-anuncioVotacao-${proposicao.codProposicao}`"
    :ancora="`proposicao-anuncioVotacao-${proposicao.codProposicao}`"
    titulo="Anúncio da Votação"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                    && proposicaoEmApresentacao.campoOrdemDia === 'anuncioVotacao'"
    v-model="proposicao.roteiro.anuncioVotacao"
    @keyup="() => emit('editando' , {nomeCampo: 'anuncioVotacao',valorCampo: proposicao.roteiro.anuncioVotacao})"
    @blur="emit('blur')"/>


  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO})"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO]" />

  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'andamento'))"
    :id="`proposicao-andamento-${proposicao.codProposicao}`"
    :ancora="`proposicao-andamento-${proposicao.codProposicao}`"
    titulo="Encaminhamento"
    :msg-edicao="estadoSecoesOrdemDia
                      .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                      .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia === 'andamento'"
    v-model="proposicao.roteiro.andamento"
    @keyup="() => emit('editando' , {nomeCampo: 'andamento',valorCampo: proposicao.roteiro.andamento})"
    @blur="emit('blur')"/>

  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO})"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO]" />

  <slot name="oradores-encaminhamento"></slot>

  <slot name="procedimental-votacao-nominal"></slot>

  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'bancada'))"
    :id="`proposicao-bancada-${proposicao.codProposicao}`"
    :ancora="`proposicao-bancada-${proposicao.codProposicao}`"
    titulo="Orientação de bancada"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                    && proposicaoEmApresentacao.campoOrdemDia === 'bancada'"
    v-model="proposicao.roteiro.bancada"
    @keyup="() => emit('editando' , {nomeCampo: 'bancada',valorCampo: proposicao.roteiro.bancada})"
    @blur="emit('blur')" />

  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_BANCADA})"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_BANCADA]" />

  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'votacao'))"
    :id="`proposicao-votacao-${proposicao.codProposicao}`"
    :ancora="`proposicao-votacao-${proposicao.codProposicao}`"
    titulo="Votação"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                    && proposicaoEmApresentacao.campoOrdemDia === 'votacao'"
    :is-votacao="true"
    v-model="proposicao.roteiro.votacao"
    @keyup="() => emit('editando' , {nomeCampo: 'votacao',valorCampo: proposicao.roteiro.votacao})"
    @blur="emit('blur')"/>


  <SecaoAvulsa
    :estado-edicao="estadoSecoesOrdemDia
                      .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
    @keyup="(secao) => emit('editSecaoAvulsa', {uuid: secao.uuid, titulo: secao.titulo, valor: secao.valor, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO})"
    @remove="(indiceSecao) => emit('removeSecaoAvulsa', {indiceSecao: indiceSecao, tipoSecao: PosSecaoAvulsaoProposicao.SECOES_VOTACAO})"
    v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_VOTACAO]" />

  <slot name="procedimental-votacao-nominal-destaques"></slot>

  <slot name="procedimental-destaques"></slot>



  <SecaoDocumento
    v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'redacaoFinal'))"
    :id="`proposicao-redacaoFinal-${proposicao.codProposicao}`"
    :ancora="`proposicao-redacaoFinal-${proposicao.codProposicao}`"
    titulo="Redação Final"
    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('redacaoFinal')?.msgEdicao"
    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('redacaoFinal')?.emEdicao"
    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                    && proposicaoEmApresentacao.campoOrdemDia === 'redacaoFinal'"
    v-model="proposicao.roteiro.redacaoFinal"
    @keyup="() => emit('editando' , {nomeCampo: 'redacaoFinal',valorCampo: proposicao.roteiro.redacaoFinal})"
    @blur="emit('blur')"/>

</div>
</template>

<style scoped>

</style>