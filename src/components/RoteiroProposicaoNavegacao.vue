<script setup lang="ts">
import {
  PosSecaoAvulsaoProposicao,
  RoteiroProposicao,
} from '@/views/ordemDia/types/Proposicao';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {
  RoteiroProcedimental,
  TipoProcedimental,
} from '@/views/ordemDia/types/Procedimental';
import ItemProcedimentaisNavegacao from '@/components/ItemProcedimentaisNavegacao.vue';
import ItemProcedimentaisNavegacaoDestaque from '@/components/ItemProcedimentaisNavegacaoDestaque.vue';
import {watch} from 'vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {useRoteiroStore} from '@/stores/useRoteiroStore';

export interface RoteiroProposicaoNavegacaoProps {
  uuidSecaoEmApresentacao?: string;
  forcarVisibilidade?: {valor: boolean; version: number};
}

const {roteiroEmEdicao} = useRoteiroStore();

const props = defineProps<RoteiroProposicaoNavegacaoProps>();

export interface RoteiroProposicaoMenuEmits {
  (event: 'apresentarSecaoRoteiro', payload: {uuidSecaoRoteiro: string}): void;
}
const emit = defineEmits<RoteiroProposicaoMenuEmits>();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

const emitApresentarSecao = (uuid: string): void => {
  emit('apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid});
};

const roteiroProposicao = defineModel<RoteiroProposicao>({
  required: true,
});

watch(
  () => props.forcarVisibilidade?.version,
  () => {
    if (typeof props.forcarVisibilidade?.valor === 'boolean') {
      forcarVisibilidadeNosFilhos(props.forcarVisibilidade.valor);
    }
  }
);

const updateVisibility = (
  obj:
    | SecaoRoteiro
    | null
    | undefined
    | RoteiroProposicao
    | RoteiroProcedimental,
  novoValor: boolean
): void => {
  if (obj) {
    obj.isVisivel = novoValor;

    if (roteiroEmEdicao.codRoteiroPresidente) {
      enviarMensagemVisibilidade(obj.uuid, novoValor);
    }
  }
};

function forcarVisibilidadeNosFilhos(novoValor: boolean): void {
  updateVisibility(roteiroProposicao.value.ementa, novoValor);
  updateVisibility(roteiroProposicao.value.parecerDoRelator, novoValor);
  updateVisibility(roteiroProposicao.value.discussao, novoValor);
  updateVisibility(roteiroProposicao.value.encerramentoDiscussao, novoValor);
  updateVisibility(roteiroProposicao.value.anuncioVotacao, novoValor);
  updateVisibility(roteiroProposicao.value.encaminhamento, novoValor);
  updateVisibility(roteiroProposicao.value.bancada, novoValor);
  updateVisibility(roteiroProposicao.value.votacao, novoValor);
  updateVisibility(roteiroProposicao.value.redacaoFinal, novoValor);

  Object.values(roteiroProposicao.value.secoesAvulsas).forEach((secoes) => {
    secoes.forEach((secao) => updateVisibility(secao, novoValor));
  });

  Object.values(roteiroProposicao.value.roteirosProcedimentais).forEach(
    (procedimental: RoteiroProcedimental) => {
      updateVisibility(procedimental, novoValor);
      updateVisibility(procedimental.anuncio, novoValor);
      updateVisibility(procedimental.encaminhamento, novoValor);
      updateVisibility(procedimental.orientacaoBancada, novoValor);
      updateVisibility(procedimental.votacao, novoValor);
    }
  );

  roteiroProposicao.value.destaquesRoteiros.forEach((destaque) => {
    updateVisibility(destaque.anuncio, novoValor);
    updateVisibility(destaque.encaminhamento, novoValor);
    updateVisibility(destaque.orientacaoBancada, novoValor);
    updateVisibility(destaque.votacao, novoValor);
  });
}

// function handleAcordarPai(): void {
// roteiroProposicao.value.isVisivel = true;
// }
function handleAcordarPai(): void {
  updateVisibility(roteiroProposicao.value, true);
}

function handleOrdemPai(uuid: string, valor: boolean): void {
  roteiroProposicao.value.roteirosProcedimentais[uuid].anuncio.isVisivel =
    valor;
  roteiroProposicao.value.roteirosProcedimentais[
    uuid
  ].encaminhamento.isVisivel = valor;
  roteiroProposicao.value.roteirosProcedimentais[
    uuid
  ].orientacaoBancada.isVisivel = valor;
  roteiroProposicao.value.roteirosProcedimentais[uuid].votacao.isVisivel =
    valor;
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
      @acordar-pai="handleAcordarPai"
    />
    <ItemMenuNavegacao
      v-if="roteiroProposicao.ementa"
      :id="roteiroProposicao.ementa.uuid"
      v-model="roteiroProposicao.ementa.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.ementa.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.ementa.titulo"
      :ancora="roteiroProposicao.ementa.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.ementa!.uuid)
      "
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
      @ordem-pai="
        (novoValor) => {
          handleOrdemPai(
            TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA,
            novoValor
          );
        }
      "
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
      @ordem-pai="
        (novoValor) => {
          handleOrdemPai(TipoProcedimental.RETIRADA_PAUTA, novoValor);
        }
      "
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="
        (uuid) => emit('apresentarSecaoRoteiro', {uuidSecaoRoteiro: uuid})
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.parecerDoRelator"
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
            uuidSecaoRoteiro: roteiroProposicao.parecerDoRelator!.uuid,
          })
      "
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.discussao"
      :id="roteiroProposicao.discussao.uuid"
      v-model="roteiroProposicao.discussao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.discussao.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.discussao.titulo"
      :ancora="roteiroProposicao.discussao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.discussao!.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.encerramentoDiscussao"
      :id="roteiroProposicao.encerramentoDiscussao.uuid"
      v-model="roteiroProposicao.encerramentoDiscussao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.encerramentoDiscussao.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.encerramentoDiscussao.titulo"
      :ancora="roteiroProposicao.encerramentoDiscussao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.encerramentoDiscussao!.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_REPLICA
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.anuncioVotacao"
      :id="roteiroProposicao.anuncioVotacao.uuid"
      v-model="roteiroProposicao.anuncioVotacao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.anuncioVotacao.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.anuncioVotacao.titulo"
      :ancora="roteiroProposicao.anuncioVotacao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.anuncioVotacao!.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.encaminhamento"
      :id="roteiroProposicao.encaminhamento.uuid"
      v-model="roteiroProposicao.encaminhamento.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.encaminhamento.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.encaminhamento.titulo"
      :ancora="roteiroProposicao.encaminhamento.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.encaminhamento!.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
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
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.bancada"
      :id="roteiroProposicao.bancada.uuid"
      v-model="roteiroProposicao.bancada.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.bancada.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.bancada.titulo"
      :ancora="roteiroProposicao.bancada.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.bancada!.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_BANCADA
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.votacao"
      :id="roteiroProposicao.votacao.uuid"
      v-model="roteiroProposicao.votacao.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.votacao.uuid
      "
      :enable-collapse="false"
      titulo="Votação"
      :ancora="roteiroProposicao.votacao.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.votacao!.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemProcedimentaisNavegacaoDestaque
      v-if="
        roteiroProposicao.destaquesRoteiros &&
        roteiroProposicao.destaquesRoteiros.length > 0
      "
      v-model="roteiroProposicao.destaquesRoteiros"
      :uuid-secao-roteiro-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(payload) => emitApresentarSecao(payload.uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_VOTACAO
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_DESTAQUES
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
    />

    <ItemMenuNavegacao
      v-if="roteiroProposicao.redacaoFinal"
      :id="roteiroProposicao.redacaoFinal.uuid"
      v-model="roteiroProposicao.redacaoFinal.isVisivel"
      :is-apresentando="
        uuidSecaoEmApresentacao === roteiroProposicao.redacaoFinal.uuid
      "
      :enable-collapse="false"
      :titulo="roteiroProposicao.redacaoFinal.titulo"
      :ancora="roteiroProposicao.redacaoFinal.uuid"
      @apresentar-secao="
        () => emitApresentarSecao(roteiroProposicao.redacaoFinal?.uuid)
      "
      @acordar-pai="handleAcordarPai"
    />

    <ItemSecaoAvulsaNavegacao
      :secoes-avulsas="
        roteiroProposicao.secoesAvulsas[
          PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL
        ]
      "
      :cod-secao-em-apresentacao="uuidSecaoEmApresentacao"
      @apresentar-secao="(uuid) => emitApresentarSecao(uuid)"
      @acordar-pai="handleAcordarPai"
    />
  </div>
</template>

<style scoped></style>
