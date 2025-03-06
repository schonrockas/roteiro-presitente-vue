<script setup lang="ts">
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import RoteiroPresidente, {TipoEncerramento} from './domain/roteiro';
import {Perfil} from '@/models/usuario/negocio/Usuario';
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

const roteiroEmEdicao = defineModel<RoteiroPresidente>({required: true});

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

const {usuarioLogado} = useUsuarioStore();

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const setCodOgaoComissaoTemp = (): void => {
  if (roteiroEmEdicao.value.comissaoSelecionada?.value) {
    roteiroEmEdicao.value.codOrgao = Number(
      roteiroEmEdicao.value.comissaoSelecionada.value
    );
  }
};

const formatarMotivoCancelamento = (): void => {
  if (
    roteiroEmEdicao.value.roteiro.motivoCancelamento &&
    roteiroEmEdicao.value.roteiro
  ) {
    roteiroEmEdicao.value.roteiro.encerramento.valor =
      TextoCancelamento[roteiroEmEdicao.value.roteiro.motivoCancelamento];
  }
  if (props.isEdicao) {
    emit('enviarAtualizacaoCampo', {
      uuid: roteiroEmEdicao.value.roteiro.encerramento.uuid,
      valor: roteiroEmEdicao.value.roteiro.encerramento.valor,
    });
  }
};
</script>

<template>
  <InputEditavel
    v-model="roteiroEmEdicao.roteiro.apelido.valor"
    class="mb-2 mt-4"
    @keyup="
      () =>
        emit('enviarAtualizacaoCampo', {
          uuid: roteiroEmEdicao.roteiro.apelido.uuid,
          valor: roteiroEmEdicao.roteiro.apelido.valor,
        })
    "
  />

  <div
    v-if="
      usuarioLogado?.getPerfilAtivo() == Perfil.COMISSAO.id ||
      usuarioLogado?.getPerfilAtivo() == Perfil.COMISSAO_TEMPORARIA.id
    "
    class="card mt-4 p-2"
  >
    <h5 class="card-title">Comissão</h5>
    <div class="card-body">
      <BFormSelect
        v-if="usuarioLogado?.getPerfilAtivo() == Perfil.COMISSAO.id"
        v-model="roteiroEmEdicao.codOrgao"
        :options="usuarioLogado.getComissoesPermanentes()"
      />
      <AutocompleteAsync
        v-if="usuarioLogado?.getPerfilAtivo() == Perfil.COMISSAO_TEMPORARIA.id"
        id="comissoes-temporarias"
        v-model="roteiroEmEdicao.comissaoSelecionada"
        api-url="/v1/orgaos/comissoes-temporarias/selectOptions"
        @selecionado="setCodOgaoComissaoTemp"
      />
    </div>
  </div>

  <div class="card mt-4 p-2">
    <h5 class="card-title">Sessão/Reunião</h5>
    <div class="card-body">
      <AutocompleteAsync
        id="plenario-reuniao"
        v-model="roteiroEmEdicao.reuniaoSelecionada"
        :api-url="`/v1/reunioes/${roteiroEmEdicao.codOrgao}/selectOptions`"
        @selecionado="emit('atualizarReuniao')"
      />
    </div>
  </div>

  <div class="card mt-4 p-2">
    <h5 class="card-title">Seções do Documento</h5>

    <SecaoDocumento
      v-show="roteiroEmEdicao.roteiro.abertura.isVisivel"
      :id="roteiroEmEdicao.roteiro.abertura.uuid"
      key="abertura"
      v-model="roteiroEmEdicao.roteiro.abertura"
      :ancora="roteiroEmEdicao.roteiro.abertura.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.abertura.uuid === secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.abertura.uuid)?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.abertura.uuid)
          ?.msgEdicao
      "
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiroEmEdicao.roteiro.abertura.uuid,
            valor: roteiroEmEdicao.roteiro.abertura.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiroEmEdicao.roteiro.abertura.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      :key="roteiroEmEdicao.roteiro.abertura.uuid"
      v-model="
        roteiroEmEdicao.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
        ]
      "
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
      key="ordemTrabalho"
      v-model="roteiroEmEdicao.roteiro.ordemTrabalho"
      :ancora="roteiroEmEdicao.roteiro.ordemTrabalho?.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.ordemTrabalho?.uuid ===
        secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.ordemTrabalho?.uuid)
          ?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.ordemTrabalho?.uuid)
          ?.msgEdicao
      "
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiroEmEdicao.roteiro.ordemTrabalho?.uuid,
            valor: roteiroEmEdicao.roteiro.ordemTrabalho?.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiroEmEdicao.roteiro.ordemTrabalho?.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoDocumento
      v-show="roteiroEmEdicao.roteiro.atas.isVisivel"
      :id="roteiroEmEdicao.roteiro.atas.uuid"
      key="atas"
      v-model="roteiroEmEdicao.roteiro.atas"
      :ancora="roteiroEmEdicao.roteiro.atas.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.atas.uuid === secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.atas.uuid)?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.atas.uuid)?.msgEdicao
      "
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiroEmEdicao.roteiro.atas?.uuid,
            valor: roteiroEmEdicao.roteiro.atas?.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiroEmEdicao.roteiro.atas?.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      :key="roteiroEmEdicao.roteiro.atas.uuid"
      v-model="
        roteiroEmEdicao.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ATAS
        ]
      "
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
      v-if="roteiroEmEdicao.roteiro.inversaoPauta"
      v-show="roteiroEmEdicao.roteiro.inversaoPauta.isVisivel"
      :id="roteiroEmEdicao.roteiro.inversaoPauta.uuid"
      key="inversaoPauta"
      v-model="roteiroEmEdicao.roteiro.inversaoPauta"
      :ancora="roteiroEmEdicao.roteiro.inversaoPauta.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.inversaoPauta.uuid ===
        secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.inversaoPauta.uuid)
          ?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.inversaoPauta.uuid)
          ?.msgEdicao
      "
      @keyup="
        () =>
          emit('enviarAtualizacaoCampo', {
            uuid: roteiroEmEdicao.roteiro.inversaoPauta?.uuid,
            valor: roteiroEmEdicao.roteiro.inversaoPauta?.valor,
          })
      "
      @apresentar-secao="
        () =>
          emit('enviarMensagemAvancarSlide', {
            uuidSecaoRoteiro: roteiroEmEdicao.roteiro.inversaoPauta?.uuid,
          })
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      v-if="roteiroEmEdicao.roteiro.inversaoPauta"
      :key="roteiroEmEdicao.roteiro.inversaoPauta.uuid"
      v-model="
        roteiroEmEdicao.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
        ]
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
      v-if="roteiroEmEdicao.roteiro.expediente"
      v-show="roteiroEmEdicao.roteiro.expediente.isVisivel"
      :id="roteiroEmEdicao.roteiro.expediente.uuid"
      key="expediente"
      v-model="roteiroEmEdicao.roteiro.expediente"
      :ancora="roteiroEmEdicao.roteiro.expediente.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.expediente.uuid === secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.expediente.uuid)
          ?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.expediente.uuid)
          ?.msgEdicao
      "
      @keyup="
        () =>
          roteiroEmEdicao.roteiro.expediente
            ? emit('enviarAtualizacaoCampo', {
                uuid: roteiroEmEdicao.roteiro.expediente.uuid,
                valor: roteiroEmEdicao.roteiro.expediente.valor,
              })
            : null
      "
      @apresentar-secao="
        () =>
          roteiroEmEdicao.roteiro.expediente
            ? emit('enviarMensagemAvancarSlide', {
                uuidSecaoRoteiro: roteiroEmEdicao.roteiro.expediente.uuid,
              })
            : null
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoDocumento
      v-if="roteiroEmEdicao.roteiro.linkExpediente"
      v-show="roteiroEmEdicao.roteiro.linkExpediente.isVisivel"
      :id="roteiroEmEdicao.roteiro.linkExpediente.uuid"
      key="linkExpediente"
      v-model="roteiroEmEdicao.roteiro.linkExpediente"
      :ancora="roteiroEmEdicao.roteiro.linkExpediente.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.expediente?.uuid === secaoRoteiroEmApresentacao
      "
      :row="1"
      :esconder-text-area="true"
    >
      <template #conteudoSecao>
        <InputLink
          v-if="roteiroEmEdicao.roteiro.linkExpediente"
          v-model="roteiroEmEdicao.roteiro.linkExpediente.valor"
          label="Link Expediente"
          :em-edicao="
            estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.linkExpediente.uuid)
              ?.emEdicao
          "
          :msg-edicao="
            estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.linkExpediente.uuid)
              ?.msgEdicao
          "
          @blur="() => emit('enviarTerminoEdicaoCampo')"
          @apresentar-secao="
            () =>
              roteiroEmEdicao.roteiro.linkExpediente
                ? emit('enviarMensagemAvancarSlide', {
                    uuidSecaoRoteiro:
                      roteiroEmEdicao.roteiro.linkExpediente.uuid,
                  })
                : null
          "
          @keyup="
            () =>
              roteiroEmEdicao.roteiro.linkExpediente
                ? emit('enviarAtualizacaoCampo', {
                    uuid: roteiroEmEdicao.roteiro.linkExpediente.uuid,
                    valor: roteiroEmEdicao.roteiro.linkExpediente.valor,
                  })
                : null
          "
        />
      </template>
    </SecaoDocumento>

    <SecaoDocumento
      v-if="roteiroEmEdicao.roteiro.brevesComunicacoes"
      v-show="roteiroEmEdicao.roteiro.brevesComunicacoes.isVisivel"
      :id="roteiroEmEdicao.roteiro.brevesComunicacoes.uuid"
      key="brevesComunicacoes"
      v-model="roteiroEmEdicao.roteiro.brevesComunicacoes"
      :ancora="roteiroEmEdicao.roteiro.brevesComunicacoes.uuid"
      :is-apresentando="
        roteiroEmEdicao.roteiro.brevesComunicacoes.uuid ===
        secaoRoteiroEmApresentacao
      "
      :em-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.brevesComunicacoes.uuid)
          ?.emEdicao
      "
      :msg-edicao="
        estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.brevesComunicacoes.uuid)
          ?.msgEdicao
      "
      @keyup="
        () =>
          roteiroEmEdicao.roteiro.brevesComunicacoes
            ? emit('enviarAtualizacaoCampo', {
                uuid: roteiroEmEdicao.roteiro.brevesComunicacoes.uuid,
                valor: roteiroEmEdicao.roteiro.brevesComunicacoes.valor,
              })
            : null
      "
      @apresentar-secao="
        () =>
          roteiroEmEdicao.roteiro.brevesComunicacoes
            ? emit('enviarMensagemAvancarSlide', {
                uuidSecaoRoteiro:
                  roteiroEmEdicao.roteiro.brevesComunicacoes?.uuid,
              })
            : null
      "
      @blur="() => emit('enviarTerminoEdicaoCampo')"
    />

    <SecaoAvulsa
      :key="
        roteiroEmEdicao.roteiro.linkExpediente?.uuid ??
        roteiroEmEdicao.roteiro.brevesComunicacoes?.uuid
      "
      v-model="
        roteiroEmEdicao.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE
        ]
      "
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
      v-show="roteiroEmEdicao.roteiro.encerramento.isVisivel"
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
              v-model="roteiroEmEdicao.roteiro.tipoCancelamento"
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
              v-model="roteiroEmEdicao.roteiro.tipoCancelamento"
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
        v-if="
          roteiroEmEdicao.roteiro.tipoCancelamento ===
          TipoEncerramento.Cancelamento
        "
        class="card mt-4"
      >
        <div class="card-body">
          <h5 class="card-title">Motivo</h5>
          <b-form-select
            v-model="roteiroEmEdicao.roteiro.motivoCancelamento"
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
          roteiroEmEdicao.roteiro.tipoCancelamento &&
          (roteiroEmEdicao.roteiro.tipoCancelamento ===
            TipoEncerramento.Encerramento ||
            roteiroEmEdicao.roteiro.motivoCancelamento)
        "
        :id="roteiroEmEdicao.roteiro.encerramento.uuid"
        v-model="roteiroEmEdicao.roteiro.encerramento"
        :row="3"
        :is-apresentando="
          roteiroEmEdicao.roteiro.encerramento.uuid ===
          secaoRoteiroEmApresentacao
        "
        :em-edicao="
          estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.encerramento.uuid)
            ?.emEdicao
        "
        :msg-edicao="
          estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.encerramento.uuid)
            ?.msgEdicao
        "
        @blur="() => emit('enviarTerminoEdicaoCampo')"
        @keyup="
          () =>
            emit('enviarAtualizacaoCampo', {
              uuid: roteiroEmEdicao.roteiro.encerramento.uuid,
              valor: roteiroEmEdicao.roteiro.encerramento.valor,
            })
        "
        @apresentar-secao="
          () =>
            emit('enviarMensagemAvancarSlide', {
              uuidSecaoRoteiro: roteiroEmEdicao.roteiro.encerramento.uuid,
            })
        "
      />
    </div>
    <SecaoAvulsa
      :key="roteiroEmEdicao.roteiro.encerramento.uuid"
      v-model="
        roteiroEmEdicao.roteiro.secoesAvulsas[
          PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
        ]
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
