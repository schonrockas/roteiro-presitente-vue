<script setup lang="ts">
import {nextTick, ref, watch} from 'vue';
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
  Sessao,
} from '@/views/ordemDia/types/Proposicao';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {TipoListaOrador} from '@/views/orador/types/Orador';
import TiposModelosSelect from '@/views/modelos/components/TiposModelosSelect.vue';
import {useCustomToast} from '@/utils/messageToast';
import Destaques from '@/views/ordemDia/Destaques.vue';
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
  'atualizouProcedimentais',
]);

const procesando = ref(props.processandoOrdemDia);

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

const {secaoRoteiroEmApresentacao, enviarMensagemAvancarSlide} =
  useHandleApresentacao(store.roteiroEmEdicao);

const tipoProposicaoSelecionada = ref<SelectOption | null>(null);
const {confirm, hide} = useModalController();
const {usuarioLogado} = useUsuarioStore();
const {scrollToElement} = useScrollToElement();

watch(
  () => secaoRoteiroEmApresentacao.value,
  async (novoValor) => {
    if (novoValor && novoValor.length > 0) {
      setTimeout(() => {
        scrollToElement(`anchor-${novoValor}`, false);
      }, 100);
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
      const {data} = await axios.post<RoteiroProposicao>(
        `/v1/modelo/orgao/${usuarioLogado?.getPerfilAtivo()}/proposicao/${proposicao.codProposicao}/tipoProposicao/${tipoProposicaoSelecionada.value}`
      );
      const modeloRoteiro = data;
      if (!modeloRoteiro) {
        msg.showSuccess(`Modelo selecionado ainda não cadastrado`);
        return;
      }
      proposicoesClicadas.value.set(proposicao.codProposicao, false);
      modeloRoteiro.roteirosProcedimentais =
        proposicao.roteiro.roteirosProcedimentais;
      modeloRoteiro.oradores = proposicao.roteiro.oradores;
      proposicao.roteiro = modeloRoteiro;
      await nextTick();
      proposicoesClicadas.value.set(proposicao.codProposicao, true);
      emit('atualizacaoModelo');
      msg.showSuccess('Modelo aplicado com sucesso.');
    }
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    tipoProposicaoSelecionada.value = null;
    hide();
  }
};

const removerProposicao = (sessao, subsessao, proposicao): void => {
  const indexSessao = sessoes.value.findIndex((s) => s.letra === sessao.letra);
  if (indexSessao === -1) return;

  const indexSubsessao = sessoes.value[indexSessao].subsessao.findIndex(
    (sub) => sub.titulo === subsessao.titulo
  );
  if (indexSubsessao === -1) return;

  const indexProposicao = sessoes.value[indexSessao].subsessao[
    indexSubsessao
  ].proposicoes.findIndex((p) => p.codProposicao === proposicao.codProposicao);

  if (indexProposicao !== -1) {
    sessoes.value[indexSessao].subsessao[indexSubsessao].proposicoes.splice(
      indexProposicao,
      1
    );

    if (
      sessoes.value[indexSessao].subsessao[indexSubsessao].proposicoes
        .length === 0
    ) {
      sessoes.value[indexSessao].subsessao.splice(indexSubsessao, 1);

      if (sessoes.value[indexSessao].subsessao.length === 0) {
        sessoes.value.splice(indexSessao, 1);
      }
    }

    msg.showSuccess('Proposição e seção removidas com sucesso.');
  }
};
const {isIdSelected, setScrolledElement} = useScrollingStore();

const {tipoModeloOptions} = useTipoModeloOptions();

// Change from computed to ref
const proposicoesClicadas = ref(new Map<number, boolean>());

// Initialize the map based on the initial sessoes
const initializeProposicoesClicadas = (currentSessoes: Sessao[]): void => {
  const map = new Map<number, boolean>();
  currentSessoes.forEach((sessao) => {
    sessao.subsessao.forEach((subsessao) => {
      subsessao.proposicoes.forEach((proposicao) => {
        // Preserve existing state if available, otherwise default to false
        map.set(
          proposicao.codProposicao,
          proposicoesClicadas.value.get(proposicao.codProposicao) ?? false
        );
      });
    });
  });
  proposicoesClicadas.value = map;
};

watch(
  sessoes,
  (newSessoes) => {
    initializeProposicoesClicadas(newSessoes);
  },
  {immediate: true, deep: true}
);

const processandoProcedimentais = ref(new Map<number, boolean>());

const buscarProcedimentais = (proposicao: Proposicao): void => {
  processandoProcedimentais.value.set(proposicao.codProposicao, true);
  axios
    .put<RoteiroProposicao>(
      `/v1/procedimentais/${usuarioLogado?.getPerfilAtivo()}/proposicao`,
      JSON.parse(JSON.stringify(proposicao))
    )
    .then(({data}) => {
      if (data) {
        proposicao.roteiro.roteirosProcedimentais = data.roteirosProcedimentais;
        proposicao.roteiro.destaquesRoteiros = data.destaquesRoteiros;
        emit('atualizouProcedimentais');
      }
    })
    .catch((error) => {
      console.log(error);
    })
    .finally(() => {
      processandoProcedimentais.value.set(proposicao.codProposicao, false);
    });
};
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
            @shown="
              () => {
                proposicoesClicadas.set(proposicao.codProposicao, true);
              }
            "
            @hide="() => setScrolledElement('')"
          >
            <template #conteudo>
              <div class="mt-2" />
              <div
                v-if="store.roteiroEmEdicao?.codRoteiroPresidente"
                class="d-flex justify-content-between mt-4"
              >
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
                <button
                  class="btn btn-primary btn-sm d-flex align-items-center position-relative ms-2 btn-procedimentais"
                  title="Procedimentais"
                  :disabled="
                    processandoProcedimentais.get(proposicao.codProposicao)
                  "
                  @click="buscarProcedimentais(proposicao)"
                >
                  <BSpinner
                    v-if="
                      processandoProcedimentais.get(proposicao.codProposicao)
                    "
                    variant="light"
                    size="sm"
                  />
                  <div v-else>
                    <font-awesome-icon
                      icon="fa-solid fa-arrows-rotate"
                      class="me-2"
                    />
                    <span>Procedimentais</span>
                  </div>
                </button>
              </div>

              <div
                v-if="
                  proposicoesClicadas.get(proposicao.codProposicao) ||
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
                  @atualizar-procedimentais="
                    () => buscarProcedimentais(proposicao)
                  "
                >
                  <template #procedimental-retirada-pauta>
                    <ItemProcedimental
                      v-if="
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                      v-if="proposicao.roteiro.discussao"
                      v-show="proposicao.roteiro.discussao.isVisivel"
                      class="mt-2"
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                      v-if="proposicao.roteiro.encaminhamento"
                      v-show="proposicao.roteiro.encaminhamento.isVisivel"
                      class="mt-2"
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
                        proposicao.roteiro.destaquesRoteiros &&
                        proposicao.roteiro.destaquesRoteiros.length > 0
                      "
                      v-model="proposicao.roteiro.destaquesRoteiros"
                      :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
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
                        proposicao.roteiro.destaquesRoteiros &&
                        proposicao.roteiro.destaquesRoteiros.length > 0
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
                        proposicao.roteiro.roteirosProcedimentais &&
                        proposicao.roteiro.roteirosProcedimentais[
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
                        store.roteiroEmEdicao.codRoteiroPresidente || undefined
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
.btn-procedimentais {
  border-radius: 15px;
  box-shadow: 0px 3px 6px 0px rgba(19, 81, 180, 0.16);
}
</style>
