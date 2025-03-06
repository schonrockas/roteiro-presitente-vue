<script setup lang="ts">
import {Roteiro, TipoEncerramento} from './domain/roteiro';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {PosSecaoAvulsaoRoteiro} from '@/views/roteiro/domain/roteiro';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {MotivoCancelamento, TextoCancelamento} from '@/core/textoPadraoEnum';
import ItemProcedimental from '../ordemDia/ItemProcedimental.vue';
import { TipoListaOrador } from '../orador/types/Orador';

export interface RoteiroFormProps {
  secaoRoteiroEmApresentacao: string | undefined;
  isEdicao: boolean;
}

const props = defineProps<RoteiroFormProps>();

const roteiro = defineModel<Roteiro>({required: true});

export interface RoteiroFormEvents {
  (
    event: 'enviarAtualizacaoCampo',
    payload: {uuid: string; valor: string}
  ): void;
  (event: 'atualizarReuniao'): void;
  (
    event: 'enviarMensagemAvancarSlide',
    payload: {uuidSecaoRoteiro: string}
  ): void;
  (event: 'enviarTerminoEdicaoCampo'): void;
  (
    event: 'enviarAtualizacaoSecaoAvulsa',
    payload: {secao: SecaoRoteiro; posSecaoAvulsa: PosSecaoAvulsaoRoteiro}
  ): void;
  (
    event: 'novaSecaoAvulsa',
    payload: {secao: SecaoRoteiro; posSecaoAvulsa: PosSecaoAvulsaoRoteiro}
  ): void;
  (
    event: 'exclusaoSecaoAvulsa',
    payload: {
      indiceSecao: number;
      uuid: string;
      posSecaoAvulsa: PosSecaoAvulsaoRoteiro;
    }
  ): void;
}

const emit = defineEmits<RoteiroFormEvents>();

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const formatarMotivoCancelamento = (): void => {
  if (roteiro.value.motivoCancelamento && roteiro.value) {
    roteiro.value.encerramento.valor =
      TextoCancelamento[roteiro.value.motivoCancelamento];
  }
  if (props.isEdicao) {
    emit('enviarAtualizacaoCampo', {
      uuid: roteiro.value.encerramento.uuid,
      valor: roteiro.value.encerramento.valor,
    });
  }
};
</script>

<template>
  <InputEditavel
    v-model="roteiro.apelido.valor"
    class="mb-2 mt-4"
    @keyup="
      () =>
        emit('enviarAtualizacaoCampo', {
          uuid: roteiro.apelido.uuid,
          valor: roteiro.apelido.valor,
        })
    "
  />

  <slot name="seletor-comissao" />

  <slot name="seletor-reuniao" />
  <div class="card mt-4 p-2">
    <h5 class="card-title">Seções do Documento</h5>

    <SecaoDocumento
      v-show="roteiro.abertura.isVisivel"
      :id="roteiro.abertura.uuid"
      key="abertura"
      v-model="roteiro.abertura"
      :ancora="roteiro.abertura.uuid"
      :is-apresentando="roteiro.abertura.uuid === secaoRoteiroEmApresentacao"
      :em-edicao="estadoSecoesRoteiro.get(roteiro.abertura.uuid)?.emEdicao"
      :msg-edicao="estadoSecoesRoteiro.get(roteiro.abertura.uuid)?.msgEdicao"
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiro.abertura.uuid,
            valor: roteiro.abertura.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiro.abertura.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      :key="roteiro.abertura.uuid"
      v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_ABERTURA]"
      @blur="() => emit('enviarTerminoEdicaoCampo')"
      @keyup="
        (secaoAvulsa) =>
          emit('enviarAtualizacaoSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ABERTURA,
          })
      "
      @nova-secao="
        (secaoAvulsa) => {
          emit('novaSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ABERTURA,
          });
        }
      "
      @remove="
        ({indiceSecao, uuid}) => {
          emit('exclusaoSecaoAvulsa', {
            indiceSecao,
            uuid,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ABERTURA,
          });
        }
      "
    />

    <ItemProcedimental
    v-if="
        roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal &&
        roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal.anuncio
      "
      :id="roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal.uuid "
      v-model="roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal"
      :cod-roteiro="roteiroEmEdicao.codRoteiroPresidente || undefined"
      :uuid-secao-roteiro="props.secaoRoteiroEmApresentacao"
      :tipo-lista-orador="TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA"
    />

    <SecaoDocumento
      v-if="
        roteiroEmEdicao.roteiro.ordemTrabalho &&
        roteiroEmEdicao.roteiro.ordemTrabalho.valor
      "
      v-show="roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel"
      :id="roteiroEmEdicao.roteiro.ordemTrabalho?.uuid"
      v-if="roteiro.ordemTrabalho && roteiro.ordemTrabalho.isVisivel"
      v-show="roteiro.ordemTrabalho.isVisivel"
      :id="roteiro.ordemTrabalho?.uuid"
      key="ordemTrabalho"
      v-model="roteiro.ordemTrabalho"
      :ancora="roteiro.ordemTrabalho?.uuid"
      :is-apresentando="
        roteiro.ordemTrabalho?.uuid === secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiro.ordemTrabalho?.uuid)?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiro.ordemTrabalho?.uuid)?.msgEdicao
      "
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiro.ordemTrabalho?.uuid,
            valor: roteiro.ordemTrabalho?.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiro.ordemTrabalho?.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoDocumento
      v-show="roteiro.atas.isVisivel"
      :id="roteiro.atas.uuid"
      key="atas"
      v-model="roteiro.atas"
      :ancora="roteiro.atas.uuid"
      :is-apresentando="roteiro.atas.uuid === secaoRoteiroEmApresentacao"
      :em-edicao="estadoSecoesRoteiro.get(roteiro.atas.uuid)?.emEdicao"
      :msg-edicao="estadoSecoesRoteiro.get(roteiro.atas.uuid)?.msgEdicao"
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiro.atas?.uuid,
            valor: roteiro.atas?.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiro.atas?.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      :key="roteiro.atas.uuid"
      v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_ATAS]"
      @blur="() => emit('enviarTerminoEdicaoCampo')"
      @keyup="
        (secaoAvulsa) =>
          emit('enviarAtualizacaoSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ATAS,
          })
      "
      @nova-secao="
        (secaoAvulsa) => {
          emit('novaSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ATAS,
          });
        }
      "
      @remove="
        ({indiceSecao, uuid}) =>
          emit('exclusaoSecaoAvulsa', {
            indiceSecao,
            uuid,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ATAS,
          })
      "
    />

    <SecaoDocumento
      v-if="roteiro.inversaoPauta"
      v-show="roteiro.inversaoPauta.isVisivel"
      :id="roteiro.inversaoPauta.uuid"
      key="inversaoPauta"
      v-model="roteiro.inversaoPauta"
      :ancora="roteiro.inversaoPauta.uuid"
      :is-apresentando="
        roteiro.inversaoPauta.uuid === secaoRoteiroEmApresentacao
      "
      :em-edicao="estadoSecoesRoteiro.get(roteiro.inversaoPauta.uuid)?.emEdicao"
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiro.inversaoPauta.uuid)?.msgEdicao
      "
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiro.inversaoPauta?.uuid,
            valor: roteiro.inversaoPauta?.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiro.inversaoPauta?.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      v-if="roteiro.inversaoPauta"
      :key="roteiro.inversaoPauta.uuid"
      v-model="
        roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA]
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
      @keyup="
        (secaoAvulsa) =>
          emit('enviarAtualizacaoSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA,
          })
      "
      @nova-secao="
        (secaoAvulsa) => {
          emit('novaSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA,
          });
        }
      "
      @remove="
        ({indiceSecao, uuid}) => {
          emit('exclusaoSecaoAvulsa', {
            indiceSecao,
            uuid,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA,
          });
        }
      "
    />

    <SecaoDocumento
      v-if="roteiro.expediente"
      v-show="roteiro.expediente.isVisivel"
      :id="roteiro.expediente.uuid"
      key="expediente"
      v-model="roteiro.expediente"
      :ancora="roteiro.expediente.uuid"
      :is-apresentando="roteiro.expediente.uuid === secaoRoteiroEmApresentacao"
      :em-edicao="estadoSecoesRoteiro.get(roteiro.expediente.uuid)?.emEdicao"
      :msg-edicao="estadoSecoesRoteiro.get(roteiro.expediente.uuid)?.msgEdicao"
      @keyup="
        () =>
          roteiro.expediente
            ? emit('enviarAtualizacaoCampo', {
                uuid: roteiro.expediente.uuid,
                valor: roteiro.expediente.valor,
              })
            : null
      "
      @apresentar-secao="
        () =>
          roteiro.expediente
            ? emit('enviarMensagemAvancarSlide', {
                uuidSecaoRoteiro: roteiro.expediente.uuid,
              })
            : null
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoDocumento
      v-if="roteiro.linkExpediente"
      v-show="roteiro.linkExpediente.isVisivel"
      :id="roteiro.linkExpediente.uuid"
      key="linkExpediente"
      v-model="roteiro.linkExpediente"
      :ancora="roteiro.linkExpediente.uuid"
      :is-apresentando="roteiro.expediente?.uuid === secaoRoteiroEmApresentacao"
      :row="1"
      :esconder-text-area="true"
    >
      <template #conteudoSecao>
        <InputLink
          v-if="roteiro.linkExpediente"
          v-model="roteiro.linkExpediente.valor"
          label="Link Expediente"
          :em-edicao="
            estadoSecoesRoteiro.get(roteiro.linkExpediente.uuid)?.emEdicao
          "
          :msg-edicao="
            estadoSecoesRoteiro.get(roteiro.linkExpediente.uuid)?.msgEdicao
          "
          @blur="() => emit('enviarTerminoEdicaoCampo')"
          @apresentar-secao="
            () =>
              roteiro.linkExpediente
                ? emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro: roteiro.linkExpediente.uuid,
                  })
                : null
          "
          @keyup="
            () =>
              roteiro.linkExpediente
                ? emit('enviarAtualizacaoCampo', {
                    uuid: roteiro.linkExpediente.uuid,
                    valor: roteiro.linkExpediente.valor,
                  })
                : null
          "
        />
      </template>
    </SecaoDocumento>

    <SecaoDocumento
      v-if="roteiro.brevesComunicacoes"
      v-show="roteiro.brevesComunicacoes.isVisivel"
      :id="roteiro.brevesComunicacoes.uuid"
      key="brevesComunicacoes"
      v-model="roteiro.brevesComunicacoes"
      :ancora="roteiro.brevesComunicacoes.uuid"
      :is-apresentando="
        roteiro.brevesComunicacoes.uuid === secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiro.brevesComunicacoes.uuid)?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiro.brevesComunicacoes.uuid)?.msgEdicao
      "
      @keyup="
        () =>
          roteiro.brevesComunicacoes
            ? emit('enviarAtualizacaoCampo', {
                uuid: roteiro.brevesComunicacoes.uuid,
                valor: roteiro.brevesComunicacoes.valor,
              })
            : null
      "
      @apresentar-secao="
        () =>
          roteiro.brevesComunicacoes
            ? emit('enviarMensagemAvancarSlide', {
                uuidSecaoRoteiro: roteiro.brevesComunicacoes?.uuid,
              })
            : null
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      :key="roteiro.linkExpediente?.uuid ?? roteiro.brevesComunicacoes?.uuid"
      v-model="roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE]"
      @blur="() => emit('enviarTerminoEdicaoCampo')"
      @keyup="
        (secaoAvulsa) =>
          emit('enviarAtualizacaoSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE,
          })
      "
      @nova-secao="
        (secaoAvulsa) => {
          emit('novaSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE,
          });
        }
      "
      @remove="
        ({indiceSecao, uuid}) => {
          emit('exclusaoSecaoAvulsa', {
            indiceSecao,
            uuid,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE,
          });
        }
      "
    />

    <slot name="ordem-dia" />

    <div
      v-show="roteiro.encerramento.isVisivel"
      id="div-secao-encerramento"
      key="encerramento"
    >
      <div class="card mt-4">
        <div class="card-body">
          <h5 class="card-title">
            Tipo de Finalização
            <span class="text-danger">*</span>
          </h5>
          <div>
            <BFormRadio
              v-model="roteiro.tipoCancelamento"
              name="tipoFinalizacao"
              :value="TipoEncerramento.Encerramento"
              @change="
                () =>
                  emit('enviarAtualizacaoCampo', {
                    uuid: 'tipoCancelamento',
                    valor: 'tipoCancelamento',
                  })
              "
            >
              Encerramento
            </BFormRadio>
            <BFormRadio
              v-model="roteiro.tipoCancelamento"
              name="tipoFinalizacao"
              :value="TipoEncerramento.Cancelamento"
              @change="
                () =>
                  emit('enviarAtualizacaoCampo', {
                    uuid: 'tipoCancelamento',
                    valor: 'tipoCancelamento',
                  })
              "
            >
              Cancelamento
            </BFormRadio>
          </div>
        </div>
      </div>

      <div
        v-if="roteiro.tipoCancelamento === TipoEncerramento.Cancelamento"
        class="card mt-4"
      >
        <div class="card-body">
          <h5 class="card-title">Motivo</h5>
          <b-form-select
            v-model="roteiro.motivoCancelamento"
            :options="[
              {
                value: MotivoCancelamento.FaltaQuorum,
                text: MotivoCancelamento.FaltaQuorum,
              },
              {
                value: MotivoCancelamento.AberturaOrdemDia,
                text: MotivoCancelamento.AberturaOrdemDia,
              },
              {
                value: MotivoCancelamento.Outros,
                text: MotivoCancelamento.Outros,
              },
            ]"
            @change="formatarMotivoCancelamento"
          />
        </div>
      </div>

      <SecaoDocumento
        v-if="
          roteiro.tipoCancelamento &&
          (roteiro.tipoCancelamento === TipoEncerramento.Encerramento ||
            roteiro.motivoCancelamento)
        "
        :id="roteiro.encerramento.uuid"
        v-model="roteiro.encerramento"
        :row="3"
        :is-apresentando="
          roteiro.encerramento.uuid === secaoRoteiroEmApresentacao
        "
        :em-edicao="
          estadoSecoesRoteiro.get(roteiro.encerramento.uuid)?.emEdicao
        "
        :msg-edicao="
          estadoSecoesRoteiro.get(roteiro.encerramento.uuid)?.msgEdicao
        "
        @blur="() => emit('enviarTerminoEdicaoCampo')"
        @keyup="
          () =>
            emit('enviarAtualizacaoCampo', {
              uuid: roteiro.encerramento.uuid,
              valor: roteiro.encerramento.valor,
            })
        "
        @apresentar-secao="
          () =>
            emit('enviarMensagemAvancarSlide', {
              uuidSecaoRoteiro: roteiro.encerramento.uuid,
            })
        "
      />
    </div>
    <SecaoAvulsa
      :key="roteiro.encerramento.uuid"
      v-model="
        roteiro.secoesAvulsas[PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO]
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
      @keyup="
        (codigo) =>
          emit('enviarAtualizacaoSecaoAvulsa', {
            secao: codigo,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO,
          })
      "
      @nova-secao="
        (secaoAvulsa) => {
          emit('novaSecaoAvulsa', {
            secao: secaoAvulsa,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO,
          });
        }
      "
      @remove="
        ({indiceSecao, uuid}) => {
          emit('exclusaoSecaoAvulsa', {
            indiceSecao,
            uuid,
            posSecaoAvulsa: PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO,
          });
        }
      "
    />
  </div>
</template>

<style scoped></style>
