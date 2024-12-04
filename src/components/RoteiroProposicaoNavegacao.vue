<script setup lang="ts">
import {PosSecaoAvulsaoProposicao, RoteiroProposicao} from '@/views/ordemDia/types/Proposicao';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import ItemProcedimentaisNavegacao from '@/components/ItemProcedimentaisNavegacao.vue';
import ItemProcedimentaisNavegacaoDestaque from '@/components/ItemProcedimentaisNavegacaoDestaque.vue';

export interface RoteiroProposicaoNavegacaoProps {
  uuidSecaoEmApresentacao?: string,
  roteiroProposicao: RoteiroProposicao
}

const props = defineProps<RoteiroProposicaoNavegacaoProps>();

export interface RoteiroProposicaoMenuEmits {
  (event: 'apresentarSecaoRoteiro', payload: {uuidSecaoRoteiro: string}) : void;
}
const emit = defineEmits<RoteiroProposicaoMenuEmits>();

const emitApresentarSecao = (uuid: string) => {
  emit( 'apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid});
}

</script>

<template>
  <div>
      <ItemMenuNavegacao :id="roteiroProposicao.ementa.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.ementa.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.ementa.titulo"
                         :ancora="roteiroProposicao.ementa.uuid"
                         v-model="roteiroProposicao.ementa.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.ementa.uuid)"/>


      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de VOTAÇÃO NOMINAL RETIRADA DE PAUTA`">
      </ItemProcedimentaisNavegacao>

      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.RETIRADA_PAUTA]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de RETIRADA DE PAUTA`">
      </ItemProcedimentaisNavegacao>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarSecaoRoteiro',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.parecerDoRelator.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.parecerDoRelator.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.parecerDoRelator.titulo"
                         :ancora="roteiroProposicao.parecerDoRelator.uuid"
                         v-model="roteiroProposicao.parecerDoRelator.isVisivel"
                         @apresentar-secao="() => emit('apresentarSecaoRoteiro',{uuidSecaoRoteiro: roteiroProposicao.parecerDoRelator.uuid})"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emit('apresentarSecaoRoteiro',{uuidSecaoRoteiro: uuid})"
      ></ItemSecaoAvulsaNavegacao>

      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIAMENTO DE DISCUSSÃO`">

      </ItemProcedimentaisNavegacao>

      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de ADIAMENTO DA DISCUSSÃO`">

      </ItemProcedimentaisNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.discussao.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.discussao.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.discussao.titulo"
                         :ancora="roteiroProposicao.discussao.uuid"
                         v-model="roteiroProposicao.discussao.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.discussao.uuid)"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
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
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.anuncioVotacao.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.anuncioVotacao.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.anuncioVotacao.titulo"
                         :ancora="roteiroProposicao.anuncioVotacao.uuid"
                         v-model="roteiroProposicao.anuncioVotacao.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.anuncioVotacao.uuid)"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      />

      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIANTAMENTO DE VOTAÇÃO`">
      </ItemProcedimentaisNavegacao>

      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de ADIAMENTO DA VOTAÇÃO`">

      </ItemProcedimentaisNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.encaminhamento.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.encaminhamento.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.encaminhamento.titulo"
                         :ancora="roteiroProposicao.encaminhamento.uuid"
                         v-model="roteiroProposicao.encaminhamento.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.encaminhamento.uuid)"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      ></ItemSecaoAvulsaNavegacao>

      <ItemProcedimentaisNavegacao
        :roteiroProcedimental="roteiroProposicao.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
        :enable-collapse="true"
        :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
        :titulo="`Requerimento de VOTAÇÃO NOMINAL`">
      </ItemProcedimentaisNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.bancada.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.bancada.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.bancada.titulo"
                         :ancora="roteiroProposicao.bancada.uuid"
                         v-model="roteiroProposicao.bancada.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.bancada.uuid)"/>


      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_BANCADA]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) =>  emitApresentarSecao(uuid)"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.votacao.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.votacao.uuid"
                         :enable-collapse="false" titulo="Votação"
                         :ancora="roteiroProposicao.votacao.uuid"
                         v-model="roteiroProposicao.votacao.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.votacao.uuid)"/>


      <ItemProcedimentaisNavegacaoDestaque
        v-if="roteiroProposicao.destaquesRoteiros && roteiroProposicao.destaquesRoteiros.length > 0"
        :roteiros="roteiroProposicao.destaquesRoteiros"
        :uuid-secao-roteiro-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
      />

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_VOTACAO]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      ></ItemSecaoAvulsaNavegacao>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_DESTAQUES]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      ></ItemSecaoAvulsaNavegacao>

      <ItemMenuNavegacao :id="roteiroProposicao.redacaoFinal.uuid"
                         :is-apresentando="uuidSecaoEmApresentacao === roteiroProposicao.redacaoFinal.uuid"
                         :enable-collapse="false" :titulo="roteiroProposicao.redacaoFinal.titulo"
                         :ancora="roteiroProposicao.redacaoFinal.uuid"
                         v-model="roteiroProposicao.redacaoFinal.isVisivel"
                         @apresentar-secao="() => emitApresentarSecao(roteiroProposicao.redacaoFinal.uuid)"/>

      <ItemSecaoAvulsaNavegacao
        :secoes-avulsas="roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL]"
        :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
        @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      ></ItemSecaoAvulsaNavegacao>
  </div>
</template>

<style scoped>

</style>