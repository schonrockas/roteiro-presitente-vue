<script setup lang="ts">
import {computed, nextTick, ref, watch} from 'vue';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import ItemProcedimental from './ItemProcedimental.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import AutocompleteAsync, {
  SelectOption,
} from '@/components/AutocompleteAsync.vue';
import {BButton, BSpinner, useModalController} from 'bootstrap-vue-next';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import Oradores from '../orador/Oradores.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import RoteiroProposicaoForm, {
  EditProposicaoMsg,
  EditSecaoAvulsaMsg,
  RemovSecaoAvulsaMsg,
} from '@/views/ordemDia/RoteiroProposicaoForm.vue';

import {
  PosSecaoAvulsaoProposicao,
  Proposicao,
  RoteiroProposicao,
} from '@/views/ordemDia/types/Proposicao';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {TipoListaOrador} from '@/views/orador/types/Orador';
import TiposModelosSelect from '@/views/modelos/TiposModelosSelect.vue';
import {useCustomToast} from '@/utils/messageToast';
import Destaques from '@/views/ordemDia/Destaques.vue';
import {Sessao} from '../roteiro/domain/roteiro';
import {useScrollingStore} from '@/stores/useScrollingStore';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useTipoModeloOptions} from '@/composables/useTipoModeloOptions';
import {useScrollToElement} from '@/composables/useScrollToElement';
const store = useRoteiroStore();

const msg = useCustomToast();

export interface OrdemDiaProps {
  processandoOrdemDia: boolean;
}

const props = defineProps<OrdemDiaProps>();

const sessoes = defineModel<Sessao[]>({required: true});

const emit = defineEmits([
  'mudancaOrdemDia',
  'blur',
  'mudancaSecaoAvulsa',
  'exclusaoSecaoAvulsa',
  'mudancaProcedimental',
  'atualizarOradores',
  'novaSecaoAvulsa',
  'atualizacaoModelo',
]);

const procesando = ref(false);

watch(
  () => props.processandoOrdemDia,
  (novoValor) => {
    procesando.value = novoValor;
  }
);

const emitirModificacaoOrdemDia = (
  indexSessao,
  indexSubsessao,
  indexProposicao,
  idCampo,
  valor
): void => {
  emit('mudancaOrdemDia', {
    indexSessao: indexSessao,
    indexSubsessao: indexSubsessao,
    indexProposicao: indexProposicao,
    uuidSecaoRoteiro: idCampo,
    valor: valor,
  });
};

const emitirMudancaSecaoAvulsa = (
  indexSessao: number,
  indexSubsessao: number,
  indexProposicao: number,
  uuid: string,
  titulo: string,
  valor: string,
  tipoSecaoAvulsa: PosSecaoAvulsaoProposicao
): void => {
  emit('mudancaSecaoAvulsa', {
    indexSessao: indexSessao,
    indexSubsessao: indexSubsessao,
    indexProposicao: indexProposicao,
    uuid,
    titulo,
    valor,
    tipoSecaoAvulsa,
  });
};

const emitirNovaSecaoAvulsa = (
  indexSessao: number,
  indexSubsessao: number,
  indexProposicao: number,
  uuid: string,
  titulo: string,
  valor: string,
  tipoSecaoAvulsa: PosSecaoAvulsaoProposicao
): void => {
  emit('novaSecaoAvulsa', {
    indexSessao: indexSessao,
    indexSubsessao: indexSubsessao,
    indexProposicao: indexProposicao,
    uuid,
    titulo,
    valor,
    tipoSecaoAvulsa,
  });
};

const emitirExclusaoSecaoAvulsa = (
  indexSessao: number,
  indexSubsessao: number,
  indexProposicao: number,
  indexSecao: number,
  uuid: string,
  tipoSecaoAvulsa: PosSecaoAvulsaoProposicao
): void => {
  emit('exclusaoSecaoAvulsa', {
    indexSessao,
    indexSubsessao,
    indexProposicao,
    indexSecao,
    uuid,
    tipoSecaoAvulsa,
  });
};

const emitirMudancaProcedimental = (
  indexSessao,
  indexSubsessao,
  indexProposicao,
  tipoProcedimental,
  uuidSecaoRoteiro,
  valor
): void => {
  emit('mudancaProcedimental', {
    indexSessao,
    indexSubsessao,
    indexProposicao,
    tipoProcedimental,
    uuidSecaoRoteiro,
    valor,
  });
};

const emitirMudancaDestaque = (
  indexSessao,
  indexSubsessao,
  indexProposicao,
  tipoProcedimental,
  indexProcedimental,
  uuidSecaoRoteiro,
  valor
): void => {
  emit('mudancaProcedimental', {
    indexSessao,
    indexSubsessao,
    indexProposicao,
    tipoProcedimental,
    indexProcedimental,
    uuidSecaoRoteiro,
    valor,
  });
};

const emitirAtualizarOradores = (
  indexSessao,
  indexSubsessao,
  indexProposicao,
  tipoListaOrador,
  oradores
): void => {
  emit('atualizarOradores', {
    indexSessao,
    indexSubsessao,
    indexProposicao,
    tipoListaOrador,
    oradores,
  });
};

const proposicaoSelecionada = ref<SelectOption>();
const exibirSelectProposicao = ref(false);

const adicionarProposicao = (): void => {
  if (proposicaoSelecionada.value) {
    procesando.value = true;
    axios
      .get<Proposicao>(
        `/v1/ordemDia/proposicoes/${proposicaoSelecionada.value.value}/orgao/${store.roteiroEmEdicao.codOrgao}`
      )
      .then(({data}) => {
        try {
          store.roteiroEmEdicao.adicionarProposicaoRascunho(data);
          proposicaoSelecionada.value = undefined;
          msg.showSuccess('Proposição adicionada com sucesso!');
        } catch (error) {
          msg.showError((error as Error).message);
        }
      })
      .catch((error) => {
        msg.showError(tratarErroPadrao(error));
      })
      .finally(() => {
        procesando.value = false;
      });
  }
};

const atualizarOradores = (): Promise<void[]> => {
  const proposicoes = store.roteiroEmEdicao.obterProposicoesMap();
  const promises: Promise<void>[] = [];
  for (let proposicao of proposicoes.values()) {
    let promise = axios
      .get(
        `/v1/oradores/orgao/${store.roteiroEmEdicao.codOrgao}/proposicao/${proposicao.codProposicao}`
      )
      .then(({data}) => {
        Object.assign(proposicao.roteiro.oradores, data);
      });
    promises.push(promise);
  }
  return Promise.all(promises);
};

defineExpose({
  atualizarOradores,
});

const {secaoRoteiroEmApresentacao, enviarMensagemAvancarSlide} =
  useHandleApresentacao(store.roteiroEmEdicao);

const tipoProposicaoSelecionada = ref<SelectOption | null>(null);
const {confirm, hide} = useModalController();
const {usuarioLogado} = useUsuarioStore();
const {scrollToElement} = useScrollToElement();

watch(
  () => secaoRoteiroEmApresentacao.value,
  async (novoValor) => {
    if (novoValor && Array.isArray(novoValor) && novoValor.length > 0) {
      await nextTick();
      scrollToElement(`anchor-${novoValor[0]}`, false);
    }
  }
);

const aplicarModeloRoteiro = async (proposicao: Proposicao): Promise<void> => {
  try {
    const confirmarAplicacao = await confirm?.({
      props: {
        title: 'Aplicar Modelo ao Roteiro',
        body: `Tem certeza que deseja aplicar o modelo selecionado à proposição ${proposicao.nomeProposicao}?
                                                   ATENÇÃO: Esta ação irá substituir o conteúdo atual do roteiro.`,
      },
    });
    if (confirmarAplicacao) {
      procesando.value = true;
      const antigoUuid = proposicao.roteiro.uuid;
      const codProposicao = proposicao.codProposicao;
      const {data} = await axios.post<RoteiroProposicao>(
        `/v1/modelo/orgao/${usuarioLogado?.getPerfilAtivo()}/proposicao/${proposicao.codProposicao}/tipoProposicao/${tipoProposicaoSelecionada.value}`
      );
      const modeloRoteiro = data;
      modeloRoteiro.roteirosProcedimentais =
        proposicao.roteiro.roteirosProcedimentais;
      modeloRoteiro.oradores = proposicao.roteiro.oradores;
      proposicao.roteiro = modeloRoteiro;

      await nextTick();
      const novaProposicao = store.roteiroEmEdicao
        .obterProposicoesMap()
        .get(codProposicao);

      if (novaProposicao && novaProposicao.roteiro.uuid) {
        secaoRoteiroEmApresentacao.value = [novaProposicao.roteiro.uuid];
        if (!Array.isArray(secaoRoteiroEmApresentacao.value)) {
          secaoRoteiroEmApresentacao.value = [];
        }

        secaoRoteiroEmApresentacao.value =
          secaoRoteiroEmApresentacao.value.filter((id) => id !== antigoUuid);
        secaoRoteiroEmApresentacao.value.push(novaProposicao.roteiro.uuid);
        proposicoesClicadas.value.set(novaProposicao.roteiro.uuid, true);
      }

      emit('atualizacaoModelo');
      msg.showSuccess('Modelo aplicado com sucesso.');
    }
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    procesando.value = false;
    tipoProposicaoSelecionada.value = null;
    hide();
  }
};

const removerProposicao = (sessao, subsessao, proposicao): void => {
  const indexSessao = sessoes.value.indexOf(sessao);
  const indexSubsessao = sessao.subsessao.indexOf(subsessao);
  const indexProposicao = subsessao.proposicoes.indexOf(proposicao);

  if (indexSessao !== -1 && indexSubsessao !== -1 && indexProposicao !== -1) {
    store.roteiroEmEdicao.roteiro.ordemDia[indexSessao].subsessao[
      indexSubsessao
    ].proposicoes.splice(indexProposicao, 1);

    if (
      store.roteiroEmEdicao.roteiro.ordemDia[indexSessao].subsessao[
        indexSubsessao
      ].proposicoes.length === 0
    ) {
      store.roteiroEmEdicao.roteiro.ordemDia[indexSessao].subsessao.splice(
        indexSubsessao,
        1
      );

      if (
        store.roteiroEmEdicao.roteiro.ordemDia[indexSessao].subsessao.length ===
        0
      ) {
        store.roteiroEmEdicao.roteiro.ordemDia.splice(indexSessao, 1);
      }
    }

    msg.showSuccess('Proposição e seção removidas com sucesso.');
  }
};
const {isIdSelected} = useScrollingStore();

const {tipoModeloOptions} = useTipoModeloOptions();

const proposicoesClicadas = computed(() => {
  const map = new Map<string, boolean>();

  store.roteiroEmEdicao.roteiro.ordemDia.forEach((sessao) => {
    sessao.subsessao.forEach((subsessao) => {
      subsessao.proposicoes.forEach((proposicao) => {
        map.set(proposicao.roteiro.uuid, false);
      });
    });
  });
  return map;
});
</script>

<template>
  <div class="card mt-4 p-2">
    <div class="d-flex justify-content-between align-items-center">
      <h5 class="card-title">Ordem do Dia</h5>
      <BButton
        variant="success"
        @click="() => (exibirSelectProposicao = !exibirSelectProposicao)"
      >
        <font-awesome-icon
          v-if="exibirSelectProposicao"
          icon="fa-minus"
        />
        <font-awesome-icon
          v-else
          icon="fa-plus"
        />
      </BButton>
    </div>
    <hr class="mt-2 mb-3" />
    <BSpinner
      v-if="procesando"
      variant="success"
    />
    <div
      v-else
      class="card-body"
    >
      <slot name="pre-ordem-dia" />

      <div
        v-if="exibirSelectProposicao"
        class="row mt-4"
      >
        <div class="col-10">
          <AutocompleteAsync
            id="plenario-reuniao"
            v-model="proposicaoSelecionada"
            api-url="/v1/ordemDia/proposicoes.select"
            class="mb-4"
          />
        </div>
        <div class="col-2">
          <BButton
            variant="success"
            :disabled="procesando"
            class="d-block w-100"
            @click="adicionarProposicao"
          >
            Salvar
          </BButton>
        </div>
      </div>
      <div v-if="sessoes.length == 0">
        <span>Não foram encontrados itens para a reunião selecionada.</span>
      </div>

      <div
        v-for="(sessao, indexSessao) in sessoes"
        v-else
        :key="sessao.titulo"
      >
        <div class="mt-3 mb-3" />

        <h5>{{ `${sessao.letra} - ${sessao.titulo}` }}</h5>
        <div
          v-for="(subsessao, indexSubsessao) in sessao.subsessao"
          :key="subsessao.titulo"
        >
          <span class="text-danger">
            <strong>{{ subsessao.titulo }}</strong>
          </span>
          <CollapseWrapper
            v-for="(proposicao, indexProposicao) in subsessao.proposicoes"
            v-show="proposicao.roteiro.isVisivel"
            :id="proposicao.roteiro.uuid"
            :key="proposicao.codProposicao"
            :label="proposicao.tituloFormatado"
            :abrir-collapse="
              secaoRoteiroEmApresentacao?.includes(proposicao.roteiro.uuid) ||
              isIdSelected(proposicao.roteiro.uuid)
            "
            :is-rascunho="sessao.letra === 'X'"
            @remover-proposicao="
              removerProposicao(sessao, subsessao, proposicao)
            "
            @shown="(uuid) => proposicoesClicadas.set(uuid, true)"
          >
            <template #conteudo>
              <div class="mt-2" />
              <div class="d-flex justify-content-start mt-4">
                <button
                  class="btn btn-outline-primary btn-sm d-flex align-items-center position-relative"
                  title="Aplicar Modelo"
                >
                  <font-awesome-icon
                    icon="fa-file-alt"
                    class="me-2"
                  />
                  <span class="slide-text">Aplicar Modelo</span>
                  <TiposModelosSelect
                    v-model="tipoProposicaoSelecionada"
                    :opcoes-tipo-modelo="tipoModeloOptions"
                    class="ms-2"
                    @change="() => aplicarModeloRoteiro(proposicao)"
                  />
                </button>
              </div>

              <div
                v-if="
                  proposicoesClicadas.get(proposicao.roteiro.uuid) ||
                  isIdSelected(proposicao.roteiro.uuid)
                "
                class="mt-2"
              >
                <p>{{ proposicao.subTitulo }}</p>
                <RoteiroProposicaoForm
                  v-model="
                    sessoes[indexSessao].subsessao[indexSubsessao].proposicoes[
                      indexProposicao
                    ].roteiro
                  "
                  :index-proposicao="indexProposicao"
                  :index-subsessao="indexSubsessao"
                  :index-sessao="indexSessao"
                  :id-secao-em-apresentacao="secaoRoteiroEmApresentacao"
                  @editando="
                    (editProposicao: EditProposicaoMsg) =>
                      emitirModificacaoOrdemDia(
                        indexSessao,
                        indexSubsessao,
                        indexProposicao,
                        editProposicao.idCampo,
                        editProposicao.valorCampo
                      )
                  "
                  @edit-secao-avulsa="
                    (editSecaoAvulsa: EditSecaoAvulsaMsg) =>
                      emitirMudancaSecaoAvulsa(
                        indexSessao,
                        indexSubsessao,
                        indexProposicao,
                        editSecaoAvulsa.uuid,
                        editSecaoAvulsa.titulo,
                        editSecaoAvulsa.valor,
                        editSecaoAvulsa.tipoSecao
                      )
                  "
                  @nova-secao-avulsa="
                    (novaSecaoAvulsa: EditSecaoAvulsaMsg) =>
                      emitirNovaSecaoAvulsa(
                        indexSessao,
                        indexSubsessao,
                        indexProposicao,
                        novaSecaoAvulsa.uuid,
                        novaSecaoAvulsa.titulo,
                        novaSecaoAvulsa.valor,
                        novaSecaoAvulsa.tipoSecao
                      )
                  "
                  @remove-secao-avulsa="
                    (removSecaoAvulsa: RemovSecaoAvulsaMsg) =>
                      emitirExclusaoSecaoAvulsa(
                        indexSessao,
                        indexSubsessao,
                        indexProposicao,
                        removSecaoAvulsa.indiceSecao,
                        removSecaoAvulsa.uuid,
                        removSecaoAvulsa.tipoSecao
                      )
                  "
                  @apresentar-secao="
                    () =>
                      enviarMensagemAvancarSlide({
                        uuidSecaoRoteiro: secaoRoteiroEmApresentacao,
                      })
                  "
                  @blur="emit('blur')"
                >
                  <template #procedimental-retirada-pauta>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @apresentar-secao="
                        () =>
                          enviarMensagemAvancarSlide({
                            uuidSecaoRoteiro:
                              proposicao.roteiro.roteirosProcedimentais[
                                TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA
                              ].uuid,
                          })
                      "
                      @blur="emit('blur')"
                    />

                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.RETIRADA_PAUTA
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.RETIRADA_PAUTA
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.RETIRADA_PAUTA
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.RETIRADA_PAUTA
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.RETIRADA_PAUTA
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="TipoListaOrador.RETIRADA_PAUTA"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.RETIRADA_PAUTA,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.RETIRADA_PAUTA,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @apresentar-secao="
                        () =>
                          enviarMensagemAvancarSlide({
                            uuidSecaoRoteiro:
                              proposicao.roteiro.roteirosProcedimentais[
                                TipoProcedimental.RETIRADA_PAUTA
                              ].uuid,
                          })
                      "
                      @blur="emit('blur')"
                    />
                  </template>

                  <template #procedimental-adiamento-discussao>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @apresentar-secao="
                        () =>
                          enviarMensagemAvancarSlide({
                            uuidSecaoRoteiro:
                              proposicao.roteiro.roteirosProcedimentais[
                                TipoProcedimental
                                  .VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO
                              ].uuid,
                          })
                      "
                      @blur="emit('blur')"
                    />

                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.ADIAMENTO_DISCUSSAO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.ADIAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="TipoListaOrador.ADIAMENTO_DISCUSSAO"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.ADIAMENTO_DISCUSSAO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.ADIAMENTO_DISCUSSAO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @apresentar-secao="
                        () =>
                          enviarMensagemAvancarSlide({
                            uuidSecaoRoteiro:
                              proposicao.roteiro.roteirosProcedimentais[
                                TipoProcedimental.ADIAMENTO_DISCUSSAO
                              ].uuid,
                          })
                      "
                      @blur="emit('blur')"
                    />
                  </template>

                  <template #oradores-discussao>
                    <Oradores
                      v-show="proposicao.roteiro.discussao.isVisivel"
                      class="mt-2"
                      :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                      :oradores="
                        proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]
                      "
                      :is-apresentando="
                        secaoRoteiroEmApresentacao ===
                        proposicao.roteiro.discussao.uuid
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="TipoListaOrador.DISCUSSAO"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.DISCUSSAO,
                            oradores
                          )
                      "
                    />
                  </template>

                  <template #procedimental-encerramento-discussao>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental
                            .VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental
                            .VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental
                            .VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental
                            .VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @apresentar-secao="
                        () =>
                          enviarMensagemAvancarSlide({
                            uuidSecaoRoteiro:
                              proposicao.roteiro.roteirosProcedimentais[
                                TipoProcedimental
                                  .VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO
                              ].uuid,
                          })
                      "
                      @blur="emit('blur')"
                    />

                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.ENCERRAMENTO_DISCUSSAO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.ENCERRAMENTO_DISCUSSAO
                      "
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.ENCERRAMENTO_DISCUSSAO
                        ]
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.ENCERRAMENTO_DISCUSSAO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.ENCERRAMENTO_DISCUSSAO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                    />
                  </template>

                  <template #procedimental-adiamento-votacao>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                    />

                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.ADIAMENTO_VOTACAO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.ADIAMENTO_VOTACAO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.ADIAMENTO_VOTACAO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.ADIAMENTO_VOTACAO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.ADIAMENTO_VOTACAO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="TipoListaOrador.ADIAMENTO_VOTACAO"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.ADIAMENTO_VOTACAO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.ADIAMENTO_VOTACAO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                    />
                  </template>

                  <template #oradores-encaminhamento>
                    <Oradores
                      v-show="proposicao.roteiro.encaminhamento.isVisivel"
                      class="mt-2"
                      :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.ENCAMINHAMENTO
                        ]
                      "
                      :is-apresentando="
                        secaoRoteiroEmApresentacao ===
                        proposicao.roteiro.encaminhamento.uuid
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="TipoListaOrador.ENCAMINHAMENTO"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.ENCAMINHAMENTO,
                            oradores
                          )
                      "
                    />
                  </template>

                  <template #procedimental-votacao-nominal>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.VOTACAO_NOMINAL_MERITO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.VOTACAO_NOMINAL_MERITO
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.VOTACAO_NOMINAL_MERITO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.VOTACAO_NOMINAL,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                    />
                  </template>

                  <template #procedimental-votacao-nominal-destaques>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="
                        TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE
                      "
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                    />
                  </template>

                  <template #procedimental-destaques>
                    <Destaques
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[TipoProcedimental.DESTAQUE]
                      "
                      v-model="proposicao.roteiro.destaquesRoteiros"
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :uuid-secao-roteiro-em-apresentacao="
                        secaoRoteiroEmApresentacao
                      "
                      :oradores="
                        proposicao.roteiro.oradores[TipoListaOrador.DESTAQUES]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaDestaque(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.DESTAQUE,
                            campoValor.indexProcedimental,
                            campoValor.uuid,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.DESTAQUES,
                            oradores
                          )
                      "
                      @apresentar-secao="
                        (payload) =>
                          enviarMensagemAvancarSlide({
                            uuidSecaoRoteiro: payload.uuidSecaoRoteiro,
                          })
                      "
                    />
                    <SecaoAvulsa
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[TipoProcedimental.DESTAQUE]
                      "
                      v-model="
                        proposicao.roteiro.secoesAvulsas[
                          PosSecaoAvulsaoProposicao.SECOES_DESTAQUES
                        ]
                      "
                      :uuid-elemento-pai="proposicao.roteiro.uuid"
                      @keyup="
                        (secao) =>
                          emitirMudancaSecaoAvulsa(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            secao.uuid,
                            secao.titulo,
                            secao.valor,
                            PosSecaoAvulsaoProposicao.SECOES_DESTAQUES
                          )
                      "
                      @nova-secao="
                        (secao) =>
                          emitirNovaSecaoAvulsa(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            secao.uuid,
                            secao.titulo,
                            secao.valor,
                            PosSecaoAvulsaoProposicao.SECOES_DESTAQUES
                          )
                      "
                      @remove="
                        ({indiceSecao, uuid}) =>
                          emitirExclusaoSecaoAvulsa(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            indiceSecao,
                            uuid,
                            PosSecaoAvulsaoProposicao.SECOES_DESTAQUES
                          )
                      "
                    />
                  </template>
                  <template #procedimental-quebra-intersticio>
                    <ItemProcedimental
                      v-if="
                        proposicao.procedimentais &&
                        proposicao.procedimentais[
                          TipoProcedimental.QUEBRA_INTERSTICIO
                        ]
                      "
                      :id="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.QUEBRA_INTERSTICIO
                        ].uuid
                      "
                      v-model="
                        proposicao.roteiro.roteirosProcedimentais[
                          TipoProcedimental.QUEBRA_INTERSTICIO
                        ]
                      "
                      :cod-roteiro="
                        store.roteiroEmEdicao.codRoteiroPresidente || 1
                      "
                      :procedimentais="
                        proposicao.procedimentais[
                          TipoProcedimental.QUEBRA_INTERSTICIO
                        ]
                      "
                      :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                      :oradores="
                        proposicao.roteiro.oradores[
                          TipoListaOrador.QUEBRA_INTERSTICIO
                        ]
                      "
                      :cod-proposicao="proposicao.codProposicao"
                      :tipo-lista-orador="TipoListaOrador.QUEBRA_INTERSTICIO"
                      @atualizar-oradores="
                        (oradores) =>
                          emitirAtualizarOradores(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoListaOrador.QUEBRA_INTERSTICIO,
                            oradores
                          )
                      "
                      @mudanca-item-procedimental="
                        (campoValor) =>
                          emitirMudancaProcedimental(
                            indexSessao,
                            indexSubsessao,
                            indexProposicao,
                            TipoProcedimental.QUEBRA_INTERSTICIO,
                            campoValor.uuidSecaoRoteiro,
                            campoValor.valor
                          )
                      "
                      @blur="emit('blur')"
                    />
                  </template>
                </RoteiroProposicaoForm>
              </div>
            </template>
          </CollapseWrapper>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.btn .slide-text {
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  transition:
    max-width 0.3s ease,
    opacity 0.3s ease;
  opacity: 0;
}

.btn:hover .slide-text {
  max-width: 300px;
  width: 200px;
  opacity: 1;
}

.position-relative {
  position: relative;
}

.btn-outline-primary {
  border-color: #007bff;
  color: #007bff;
}

.btn-outline-primary:hover {
  background-color: #007bff;
  color: #fff;
}
</style>
