<script setup lang="ts">
import {
  PosSecaoAvulsaoProposicao,
  RoteiroProposicao,
} from '@/views/ordemDia/types/Proposicao';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {RoteiroProcedimental, TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import ItemProcedimentaisNavegacao from '@/components/ItemProcedimentaisNavegacao.vue';
import ItemProcedimentaisNavegacaoDestaque from '@/components/ItemProcedimentaisNavegacaoDestaque.vue';
import {  watch } from 'vue';
import { SecaoRoteiro } from '@/core/secaoRoteiro';

export interface RoteiroProposicaoNavegacaoProps {
  uuidSecaoEmApresentacao?: string;
  forcarVisibilidade?: boolean;
}

const props = defineProps<RoteiroProposicaoNavegacaoProps>();

export interface RoteiroProposicaoMenuEmits {
  (event: 'apresentarSecaoRoteiro', payload: {uuidSecaoRoteiro: string}): void;
}
const emit = defineEmits<RoteiroProposicaoMenuEmits>();

const emitApresentarSecao = (uuid: string): void => {
  emit('apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid});
};

const roteiroProposicao = defineModel<RoteiroProposicao>({
  required: true,
});

watch(() => props.forcarVisibilidade, (novoValor) => {
  if (typeof novoValor === 'boolean') {
    console.log('Forçando visibilidade para:', novoValor);
    forcarVisibilidadeNosFilhos(novoValor);
  }
});

function forcarVisibilidadeNosFilhos(novoValor: boolean): void {

const updateVisibility = (secao: SecaoRoteiro | null | undefined): void => {
    if (secao) {
      secao.isVisivel = novoValor;
    }
};

updateVisibility(roteiroProposicao.value.ementa);
updateVisibility(roteiroProposicao.value.parecerDoRelator);
updateVisibility(roteiroProposicao.value.discussao);
updateVisibility(roteiroProposicao.value.encerramentoDiscussao);
updateVisibility(roteiroProposicao.value.anuncioVotacao);
updateVisibility(roteiroProposicao.value.encaminhamento);
updateVisibility(roteiroProposicao.value.bancada);
updateVisibility(roteiroProposicao.value.votacao);
updateVisibility(roteiroProposicao.value.redacaoFinal);

Object.values(roteiroProposicao.value.secoesAvulsas).forEach((secoes) => {
  secoes.forEach(updateVisibility);
});

Object.values(roteiroProposicao.value.roteirosProcedimentais).forEach(
      (procedimental: RoteiroProcedimental) => {
        procedimental.isVisivel = novoValor;
        updateVisibility(procedimental.anuncio);
        updateVisibility(procedimental.encaminhamento);
        updateVisibility(procedimental.orientacaoBancada);
        updateVisibility(procedimental.votacao);
       }
);

Object.values(roteiroProposicao.value.roteirosProcedimentais).forEach(
      (procedimental: RoteiroProcedimental) => {
        procedimental.isVisivel = novoValor;
        updateVisibility(procedimental.anuncio);
        updateVisibility(procedimental.encaminhamento);
        updateVisibility(procedimental.orientacaoBancada);
        updateVisibility(procedimental.votacao);
      }
    );

    roteiroProposicao.value.destaquesRoteiros.forEach((destaque) => {
      updateVisibility(destaque.anuncio);
      updateVisibility(destaque.encaminhamento);
      updateVisibility(destaque.orientacaoBancada);
      updateVisibility(destaque.votacao);
    });
}

function handleAcordarPai(novoValor: boolean): void {
  // roteiroProposicao.value.isVisivel = true;
  console.log('Acordando pai com valor:', novoValor);
}
</script>

<template>
  <div>
    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ANTES_EMENTA
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="
        (uuid) => emit('apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid})
      "
    />
    <ItemMenuNavegacao
      :id="roteiroProposicao.ementa.uuid"
      v-model="roteiroProposicao.ementa.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.ementa.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.ementa.titulo"
      :ancora="roteiroProposicao.ementa.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.ementa.uuid)
      "
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
        ]
      "
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      :titulo="`Requerimento de VOTAÇÃO NOMINAL RETIRADA DE PAUTA`"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.RETIRADA_PAUTA
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.RETIRADA_PAUTA
        ]
      "
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      :titulo="`Requerimento de RETIRADA DE PAUTA`"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="
        (uuid) => emit('apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid})
      "
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.parecerDoRelator.uuid"
      v-model="roteiroProposicao.parecerDoRelator.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.parecerDoRelator.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.parecerDoRelator.titulo"
      :ancora="roteiroProposicao.parecerDoRelator.uuid"
      @apresentar-secao="
        () =>
          emit('apresentarSecaoRoteiro', {
            uuidSecaoRoteiro: roteiroProposicao.parecerDoRelator.uuid,
          })
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="
        (uuid) => emit('apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid})
      "
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
        ]
      "
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIAMENTO DE DISCUSSÃO`"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.ADIAMENTO_DISCUSSAO
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.ADIAMENTO_DISCUSSAO
        ]
      "
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      :titulo="`Requerimento de ADIAMENTO DA DISCUSSÃO`"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.discussao.uuid"
      v-model="roteiroProposicao.discussao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.discussao.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.discussao.titulo"
      :ancora="roteiroProposicao.discussao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.discussao.uuid)
      "
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.encerramentoDiscussao.uuid"
      v-model="roteiroProposicao.encerramentoDiscussao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.encerramentoDiscussao.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.encerramentoDiscussao.titulo"
      :ancora="roteiroProposicao.encerramentoDiscussao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.encerramentoDiscussao.uuid)
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <!--                TODO Só deve aparecer quando for comissão.-->

    <!--                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'replica')"-->
    <!--                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao-->
    <!--                                   && proposicaoEmApresentacao.campoOrdemDia == 'replica'"-->
    <!--                                   :enable-collapse="false" titulo="Réplica do Relator"-->
    <!--                                   :ancora="`proposicao-replica-${proposicao.codProposicao}`"-->
    <!--                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'replica'})"/>-->

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_REPLICA
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.anuncioVotacao.uuid"
      v-model="roteiroProposicao.anuncioVotacao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.anuncioVotacao.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.anuncioVotacao.titulo"
      :ancora="roteiroProposicao.anuncioVotacao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.anuncioVotacao.uuid)
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
        ]
      "
      :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIANTAMENTO DE VOTAÇÃO`"
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.ADIAMENTO_VOTACAO
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.ADIAMENTO_VOTACAO
        ]
      "
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      :titulo="`Requerimento de ADIAMENTO DA VOTAÇÃO`"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.encaminhamento.uuid"
      v-model="roteiroProposicao.encaminhamento.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.encaminhamento.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.encaminhamento.titulo"
      :ancora="roteiroProposicao.encaminhamento.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.encaminhamento.uuid)
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <ItemProcedimentaisNavegacao
      v-if="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL
        ]
      "
      v-model="
        roteiroProposicao.roteirosProcedimentais[
          TipoProcedimental.VOTACAO_NOMINAL
        ]
      "
      :titulo="`Requerimento de VOTAÇÃO NOMINAL`"
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.bancada.uuid"
      v-model="roteiroProposicao.bancada.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.bancada.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.bancada.titulo"
      :ancora="roteiroProposicao.bancada.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.bancada.uuid)
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_BANCADA
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.votacao.uuid"
      v-model="roteiroProposicao.votacao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.votacao.uuid
      "
      :enable-collapse="false"
      titulo="Votação"
      :ancora="roteiroProposicao.votacao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.votacao.uuid)
      "
    />

    <ItemProcedimentaisNavegacaoDestaque
      v-if="
        roteiroProposicao.destaquesRoteiros &&
        roteiroProposicao.destaquesRoteiros.length > 0
      "
      v-model="roteiroProposicao.destaquesRoteiros"
      :uuid-secao-roteiro-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_VOTACAO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_DESTAQUES
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />

    <ItemMenuNavegacao
      :id="roteiroProposicao.redacaoFinal.uuid"
      v-model="roteiroProposicao.redacaoFinal.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.redacaoFinal.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.redacaoFinal.titulo"
      :ancora="roteiroProposicao.redacaoFinal.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.redacaoFinal.uuid)
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
    />
  </div>
</template>

<style scoped></style>
