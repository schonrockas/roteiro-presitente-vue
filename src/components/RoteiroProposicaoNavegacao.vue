<script setup lang="ts">
import {PosSecaoAvulsaoProposicao, RoteiroProposicao} from '@/views/ordemDia/types/Proposicao';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {ProcedimentalEmApresentacao} from '@/composables/useHandleApresentacao';

export interface RoteiroProposicaoNavegacaoProps {
  secaoEmApresentacao?: string,
  procedimentalEmApresentacao?: ProcedimentalEmApresentacao,
  roteiroProposicao: RoteiroProposicao
}

const props = defineProps<RoteiroProposicaoNavegacaoProps>();

export interface RoteiroProposicaoMenuEmits {
  (event: 'apresentarCampoProposicao', payload: {uuidSecaoRoteiro: string}) : void;
  (event: 'apresentarItemProcedimental', payload: {codProcedimental: string, campo: string}) : void;
}
const emit = defineEmits<RoteiroProposicaoMenuEmits>();

</script>

<template>
  <ul>
      <ItemMenuNavegacao :id="roteiroProposicao.ementa.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.ementa.uuid"
                         :enable-collapse="false" titulo="Ementa"
                         :ancora="roteiroProposicao.ementa.uuid"
                         v-model="roteiroProposicao.ementa.isVisivel"
                         @apresentar-secao="() => emit( 'apresentarCampoProposicao', {uuidSecaoRoteiro: roteiroProposicao.ementa.uuid})"/>


<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-votacaoNominal-${roteiroProposicao.uuid}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de VOTAÇÃO NOMINAL RETIRADA DE PAUTA`">-->

<!--      </ItemProcedimentaisNavegacao>-->

<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.RETIRADA_PAUTA]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-retiradaPauta-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de RETIRADA DE PAUTA`">-->
<!--      </ItemProcedimentaisNavegacao>-->

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.parecerDoRelator.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.parecerDoRelator.uuid"
                         :enable-collapse="false" titulo="Parecer do Relator"
                         :ancora="roteiroProposicao.parecerDoRelator.uuid"
                         v-model="roteiroProposicao.parecerDoRelator.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.parecerDoRelator.uuid})"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-nominalAdiamento-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIAMENTO DE DISCUSSÃO`">-->

<!--      </ItemProcedimentaisNavegacao>-->

<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-adiamentoDiscussao-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de ADIAMENTO DA DISCUSSÃO`">-->

<!--      </ItemProcedimentaisNavegacao>-->

      <ItemMenuNavegacao :id="roteiroProposicao.discussao.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.discussao.uuid"
                         :enable-collapse="false" titulo="Discussão"
                         :ancora="roteiroProposicao.discussao.uuid"
                         v-model="roteiroProposicao.discussao.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.discussao.uuid})"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <!--                TODO Só deve aparecer quando for comissão.-->

      <!--                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'replica')"-->
      <!--                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao-->
      <!--                                   && proposicaoEmApresentacao.campoOrdemDia == 'replica'"-->
      <!--                                   :enable-collapse="false" titulo="Réplica do Relator"-->
      <!--                                   :ancora="`proposicao-replica-${proposicao.codProposicao}`"-->
      <!--                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'replica'})"/>-->

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_REPLICA]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.anuncioVotacao.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.anuncioVotacao.uuid"
                         :enable-collapse="false" titulo="Anúncio de Votação"
                         :ancora="roteiroProposicao.anuncioVotacao.uuid"
                         v-model="roteiroProposicao.anuncioVotacao.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.anuncioVotacao.uuid})"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      />

<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-adiVot-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIANTAMENTO DE VOTAÇÃO`">-->
<!--      </ItemProcedimentaisNavegacao>-->

<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-adiamentoVotacao-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de ADIAMENTO DA VOTAÇÃO`">-->

<!--      </ItemProcedimentaisNavegacao>-->

      <ItemMenuNavegacao :id="roteiroProposicao.encaminhamento.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.encaminhamento.uuid"
                         :enable-collapse="false" titulo="Encaminhamento"
                         :ancora="roteiroProposicao.encaminhamento.uuid"
                         v-model="roteiroProposicao.encaminhamento.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.encaminhamento.uuid})"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

<!--      <ItemProcedimentaisNavegacao-->
<!--        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL]"-->
<!--        :enable-collapse="true"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :ancora="`procedimental-votacaoNomi-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--        :titulo="`Requerimento de VOTAÇÃO NOMINAL`">-->

<!--      </ItemProcedimentaisNavegacao>-->

      <ItemMenuNavegacao :id="roteiroProposicao.bancada.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.bancada.uuid"
                         :enable-collapse="false" titulo="Orientação de Bancada"
                         :ancora="roteiroProposicao.bancada.uuid"
                         v-model="roteiroProposicao.bancada.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.bancada.uuid})"/>


      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_BANCADA]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.votacao.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.votacao.uuid"
                         :enable-collapse="false" titulo="Votação"
                         :ancora="roteiroProposicao.votacao.uuid"
                         v-model="roteiroProposicao.votacao.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.votacao.uuid})"/>


<!--      <ItemProcedimentaisNavegacaoDestaque-->
<!--        v-if="roteiroProposicao.procedimentais && roteiroProposicao.procedimentais[TipoProcedimental.DESTAQUE]-->
<!--                        && roteiroProposicao.procedimentais && roteiroProposicao.procedimentais[TipoProcedimental.DESTAQUE].length > 0"-->
<!--        :procedimentais="roteiroProposicao.procedimentais[TipoProcedimental.DESTAQUE]"-->
<!--        :procedimental-em-apresentacao="procedimentalEmApresentacao"-->
<!--        :enable-collapse="true"-->
<!--        :ancora="`destaque-${roteiroProposicao.codProposicao}`"-->
<!--        :abrir-collapse="proposicaoEmApresentacao?.codProposicao === roteiroProposicao.codProposicao"-->
<!--        @apresentar-secao="(payload) => emit('apresentarItemProcedimental',{codProcedimental: payload.idProcedimental, campo: payload.campo})"-->
<!--      />-->

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_VOTACAO]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL]"
        :cod-secao-em-apresentacao="secaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.redacaoFinal.uuid"
                         :is-apresentando="secaoEmApresentacao === roteiroProposicao.redacaoFinal.uuid"
                         :enable-collapse="false" titulo="Redação Final"
                         :ancora="roteiroProposicao.redacaoFinal.uuid"
                         v-model="roteiroProposicao.redacaoFinal.isVisivel"
                         @apresentar-secao="() => emit('apresentarCampoProposicao',{uuidSecaoRoteiro: roteiroProposicao.redacaoFinal.uuid})"/>
  </ul>
</template>

<style scoped>

</style>