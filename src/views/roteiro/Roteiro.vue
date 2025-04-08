<script setup lang="ts">
import MenuRoteiro from '@/components/MenuRoteiro.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import RoteiroForm from './components/RoteiroForm.vue';
import arquivoService from '@/services/ArquivoService';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import OrdemDia from '@/views/ordemDia/OrdemDia.vue';
import {TipoListaOrador} from '../orador/types/Orador';
import ItemProcedimental from '../ordemDia/ItemProcedimental.vue';
import {nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue';
import {useRouter} from 'vue-router';
import VisualizadorPDF from '../pdf/VisualizadorPDF.vue';
import AlertBanner from '@/components/AlertBanner.vue';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import SeletorComissao from './components/SeletorComissao.vue';
import SeletorReuniao from './components/SeletorReuniao.vue';
import {useRoteiroWebSocket} from './composables/UseRoteiroWebSocket';
import {useProcedimentaisComissao} from './composables/UseProcedimentaisComissao';
import {useServiceStatus} from './composables/UseServiceStatus';
import {useRoteiroManagement} from './composables/UseRoteiroManagement';
import {useOrdemDiaManagement} from './composables/UseOrdemDiaManagement';
import {CategoriaOrgao} from './domain/roteiro';
import {MotivoCancelamento, TextoCancelamento} from '@/core/textoPadraoEnum';

// Props
export interface RoteiroProps {
  codRoteiroPresidente?: string;
}
const props = defineProps<RoteiroProps>();

// Store e state
const store = useRoteiroStore();
const {usuarioLogado} = useUsuarioStore();
const showModal = ref<boolean>(false);

// Composables
const {
  processandoObterRoteiro,
  processandoMenuLateral,
  isEdicao,
  obterRoteiroParaEdicao,
  salvar,
  obterRoteiroOrgao,
} = useRoteiroManagement(props.codRoteiroPresidente);
const router = useRouter();

const {
  processandoInversaoPauta,
  processandoInversaoOrdemTrabalho,
  processandoExtraPauta,
  obterProcedimentaisComissoes,
} = useProcedimentaisComissao(store.roteiroEmEdicao);

const {isServiceDown} = useServiceStatus();

const {
  estadoSecoesRoteiro,
  isApresentando,
  secaoRoteiroEmApresentacao,
  enviarAtualizacaoCampo,
  enviarAtualizacaoSecaoAvulsa,
  enviarExclusaoSecaoAvulsa,
  enviarAtualizacaoOrdemDia,
  enviarAtualizacaoSecaoAvulsaOrdemDia,
  enviarExclusaoSecaoAvulsaOrdemDia,
  enviarAtualizacaoProcedimental,
  enviarMensagemAvancarSlide,
  enviarMensagemAtualizarSlides,
  enviarMensagemAtualizarOradores,
  setupWebSocketConnection,
  cleanupWebSocket,
} = useRoteiroWebSocket(store.roteiroEmEdicao, isEdicao);

const {
  processandoOrdemDia,
  obterOrdemDiaReuniao,
  obterPlaceHoldersReuniaoSelecionada,
  atualizarOrdemDia: updateOrdemDia,
  atualizarOradores: updateOradores,
} = useOrdemDiaManagement(store.roteiroEmEdicao, enviarMensagemAtualizarSlides);

// Métodos

const enviarTerminoEdicaoCampo = (): void => {
  if (isEdicao.value) {
    salvar(false);
  }
};

const atualizarOrdemDia = async (): Promise<void> => {
  await updateOrdemDia(processandoMenuLateral);
};

const atualizarOradores = async (): Promise<void> => {
  await updateOradores(processandoMenuLateral);
};

const atualizarReuniaoComProcedimentais = async (): Promise<void> => {
  const reuniao = await obterPlaceHoldersReuniaoSelecionada();
  const reuniaoSelecionada = store.roteiroEmEdicao.reuniaoSelecionada;
  await obterRoteiroOrgao(reuniao.codTipoReuniao);
  store.roteiroEmEdicao.reuniaoSelecionada = reuniaoSelecionada;
  store.roteiroEmEdicao.substituirPlaceholders(reuniao);
  await obterOrdemDiaReuniao();
  enviarMensagemAtualizarSlides();

  if (store.roteiroEmEdicao.codOrgao !== CategoriaOrgao.Plenario) {
    await nextTick();
    obterProcedimentaisComissoes();
  }
};

const formatarMotivoCancelamento = (): void => {
  if (
    store.roteiroEmEdicao.roteiro.motivoCancelamento &&
    store.roteiroEmEdicao.roteiro
  ) {
    store.roteiroEmEdicao.roteiro.encerramento.valor =
      TextoCancelamento[store.roteiroEmEdicao.roteiro.motivoCancelamento];
  }
  if (isEdicao) {
    enviarAtualizacaoCampo(
      store.roteiroEmEdicao.roteiro.encerramento.uuid,
      store.roteiroEmEdicao.roteiro.encerramento.valor
    );
  }
};

//Mounted | Unmounted
onMounted(async () => {
  if (isEdicao.value) {
    await obterRoteiroParaEdicao();
    store.roteiroEmEdicao.codRoteiroPresidente =
      props.codRoteiroPresidente || null;
    if (store.roteiroEmEdicao.codRoteiroPresidente) {
      setupWebSocketConnection();
    }
  } else {
    await obterRoteiroOrgao();
  }
});

onBeforeUnmount(() => {
  store.$reset();
  cleanupWebSocket();
});

watch(
  () => usuarioLogado?.getPerfilAtivo(),
  () => {
    if (isEdicao.value) {
      router.push('/');
    } else {
      obterRoteiroOrgao();
    }
  }
);
</script>

<template>
  <div>
    <AlertBanner :show="isServiceDown" />
    <div class="row">
      <div class="col-12 mt-4 overflow-y-auto menu-items">
        <div
          v-if="processandoObterRoteiro"
          class="d-flex justify-content-center mt-4"
        >
          <BSpinner variant="success" />
        </div>
        <div v-show="!processandoObterRoteiro">
          <RoteiroForm
            v-model="store.roteiroEmEdicao.roteiro"
            :secao-roteiro-em-apresentacao="secaoRoteiroEmApresentacao"
            :is-edicao="isEdicao"
            :processando-inversao-pauta="processandoInversaoPauta"
            :processando-inversao-ordem-trabalho="
              processandoInversaoOrdemTrabalho
            "
            @enviar-atualizacao-campo="
              (payload) => enviarAtualizacaoCampo(payload.uuid, payload.valor)
            "
            @enviar-mensagem-avancar-slide="enviarMensagemAvancarSlide"
            @enviar-termino-edicao-campo="enviarTerminoEdicaoCampo"
            @enviar-atualizacao-secao-avulsa="
              (payload) =>
                enviarAtualizacaoSecaoAvulsa(
                  payload.secao,
                  payload.posSecaoAvulsa
                )
            "
            @nova-secao-avulsa="
              (payload) =>
                salvar(false, () =>
                  enviarAtualizacaoSecaoAvulsa(
                    payload.secao,
                    payload.posSecaoAvulsa
                  )
                )
            "
            @exclusao-secao-avulsa="
              (payload) =>
                salvar(false, () =>
                  enviarExclusaoSecaoAvulsa(
                    payload.indiceSecao,
                    payload.uuid,
                    payload.posSecaoAvulsa
                  )
                )
            "
          >
            <template #secao-apelido>
              <h5 class="card-title mb-3">Apelido</h5>
              <InputEditavel
                id="apelido-input"
                v-model="store.roteiroEmEdicao.roteiro.apelido.valor"
                class="mb-2"
                @keyup="
                  () =>
                    enviarAtualizacaoCampo(
                      store.roteiroEmEdicao.roteiro.apelido.uuid,
                      store.roteiroEmEdicao.roteiro.apelido.valor
                    )
                "
              />
            </template>
            <template #seletor-comissao>
              <SeletorComissao
                v-if="usuarioLogado?.getPerfilAtivo()"
                v-model="store.roteiroEmEdicao.comissaoSelecionada"
                :perfil-ativo="usuarioLogado?.getPerfilAtivo()"
                @comissao-selecionada="
                  () =>
                    (store.roteiroEmEdicao.codOrgao = Number(
                      store.roteiroEmEdicao.comissaoSelecionada?.value
                    ))
                "
              />
            </template>
            <template #seletor-reuniao>
              <SeletorReuniao
                v-model="store.roteiroEmEdicao.reuniaoSelecionada"
                :cod-orgao="store.roteiroEmEdicao.codOrgao"
                @atualizar-reuniao="atualizarReuniaoComProcedimentais"
              />
            </template>

            <template #ordem-trabalho>
              <div class="d-flex justify-content-center mt-2 mb-2">
                <b-button
                  v-if="
                    store.roteiroEmEdicao.codOrgao !==
                      CategoriaOrgao.Plenario &&
                    store.roteiroEmEdicao.reuniaoSelecionada
                  "
                  id="updateOrdemTrabalhos"
                  variant="outline-success"
                  size="sm"
                  :disabled="processandoInversaoOrdemTrabalho"
                  @click="obterProcedimentaisComissoes"
                >
                  <b-spinner
                    v-if="processandoInversaoOrdemTrabalho"
                    small
                    class="mr-1"
                  />
                  <i
                    v-else
                    class="fas fa-sync-alt"
                  />
                  Inversão da ordem dos trabalhos
                </b-button>
              </div>
              <ItemProcedimental
                v-if="store.roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal"
                :id="
                  store.roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal.uuid
                "
                v-model="
                  store.roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal
                "
                :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                :tipo-lista-orador="
                  TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA
                "
                :cod-roteiro="
                  store.roteiroEmEdicao.codRoteiroPresidente || undefined
                "
                @apresentar-secao="
                  () =>
                    enviarMensagemAvancarSlide({
                      uuidSecaoRoteiro:
                        store.roteiroEmEdicao.roteiro
                          .ordemTrabalhoVotacaoNominal?.uuid,
                    })
                "
                @blur="() => enviarTerminoEdicaoCampo"
                @mudanca-item-procedimental="
                  (payload) =>
                    enviarAtualizacaoCampo(
                      payload.uuidSecaoRoteiro,
                      payload.valor
                    )
                "
              />
            </template>

            <template #inversao-pauta>
              <div class="d-flex justify-content-center mt-2 mb-2">
                <b-button
                  v-if="
                    store.roteiroEmEdicao.codOrgao !==
                      CategoriaOrgao.Plenario &&
                    store.roteiroEmEdicao.reuniaoSelecionada
                  "
                  id="updateInversaoPauta"
                  variant="outline-success"
                  size="sm"
                  :disabled="processandoInversaoPauta"
                  @click="obterProcedimentaisComissoes"
                >
                  <b-spinner
                    v-if="processandoInversaoPauta"
                    small
                    class="mr-1"
                  />
                  <i
                    v-else
                    class="fas fa-sync-alt"
                  />
                  Inversão de pauta
                </b-button>
              </div>
            </template>

            <template #ordem-dia>
              <OrdemDia
                ref="ordemDia"
                v-model="store.roteiroEmEdicao.roteiro.ordemDia"
                :processando-ordem-dia="processandoOrdemDia"
                @mudanca-secao-avulsa="enviarAtualizacaoSecaoAvulsaOrdemDia"
                @atualizacao-modelo="
                  () => {
                    salvar(false, () => enviarMensagemAtualizarSlides());
                  }
                "
                @exclusao-secao-avulsa="
                  (payload) => {
                    salvar(false, () =>
                      enviarExclusaoSecaoAvulsaOrdemDia(payload)
                    );
                  }
                "
                @mudanca-ordem-dia="enviarAtualizacaoOrdemDia"
                @mudanca-procedimental="enviarAtualizacaoProcedimental"
                @blur="enviarTerminoEdicaoCampo"
                @atualizar-oradores="enviarMensagemAtualizarOradores"
                @nova-secao-avulsa="
                  (payload) => {
                    salvar(false, () =>
                      enviarAtualizacaoSecaoAvulsaOrdemDia(payload)
                    );
                  }
                "
                @atualizou-procedimentais="
                  () => {
                    salvar(false, () => enviarMensagemAtualizarSlides());
                  }
                "
              >
                <template #pre-ordem-dia>
                  <SecaoDocumento
                    v-if="store.roteiroEmEdicao.roteiro.introducaoOrdemDia"
                    v-show="
                      store.roteiroEmEdicao.roteiro.introducaoOrdemDia.isVisivel
                    "
                    :id="store.roteiroEmEdicao.roteiro.introducaoOrdemDia.uuid"
                    key="introducaoOrdemDia"
                    v-model="store.roteiroEmEdicao.roteiro.introducaoOrdemDia"
                    :ancora="
                      store.roteiroEmEdicao.roteiro.introducaoOrdemDia.uuid
                    "
                    :row="3"
                    :is-apresentando="
                      store.roteiroEmEdicao.roteiro.introducaoOrdemDia.uuid ===
                      secaoRoteiroEmApresentacao
                    "
                    :em-edicao="
                      estadoSecoesRoteiro.get(
                        store.roteiroEmEdicao.roteiro.introducaoOrdemDia.uuid
                      )?.emEdicao
                    "
                    :msg-edicao="
                      estadoSecoesRoteiro.get(
                        store.roteiroEmEdicao.roteiro.introducaoOrdemDia.uuid
                      )?.msgEdicao
                    "
                    @keyup="
                      () =>
                        enviarAtualizacaoCampo(
                          store.roteiroEmEdicao.roteiro.introducaoOrdemDia
                            ?.uuid,
                          store.roteiroEmEdicao.roteiro.introducaoOrdemDia
                            ?.valor
                        )
                    "
                    @apresentar-secao="
                      () =>
                        enviarMensagemAvancarSlide({
                          uuidSecaoRoteiro:
                            store.roteiroEmEdicao.roteiro.introducaoOrdemDia
                              ?.uuid,
                        })
                    "
                  />
                  <div class="d-flex justify-content-center mt-2">
                    <b-button
                      v-if="
                        store.roteiroEmEdicao.codOrgao !==
                          CategoriaOrgao.Plenario &&
                        store.roteiroEmEdicao.reuniaoSelecionada
                      "
                      id="updateExtraPauta"
                      variant="outline-success"
                      size="sm"
                      :disabled="processandoInversaoOrdemTrabalho"
                      @click="obterProcedimentaisComissoes"
                    >
                      <b-spinner
                        v-if="processandoInversaoOrdemTrabalho"
                        small
                        class="mr-1"
                      />
                      <i
                        v-else
                        class="fas fa-sync-alt"
                      />
                      Extra pauta
                    </b-button>
                  </div>
                  <ItemProcedimental
                    v-if="
                      store.roteiroEmEdicao.roteiro.extraPautaVotacaoNominal
                    "
                    :id="
                      store.roteiroEmEdicao.roteiro.extraPautaVotacaoNominal
                        .uuid
                    "
                    v-model="
                      store.roteiroEmEdicao.roteiro.extraPautaVotacaoNominal
                    "
                    :uuid-secao-roteiro="secaoRoteiroEmApresentacao"
                    :tipo-lista-orador="
                      TipoListaOrador.VOTACAO_NOMINAL_EXTRA_PAUTA
                    "
                    :cod-roteiro="
                      store.roteiroEmEdicao.codRoteiroPresidente || undefined
                    "
                    @apresentar-secao="
                      () =>
                        enviarMensagemAvancarSlide({
                          uuidSecaoRoteiro:
                            store.roteiroEmEdicao.roteiro
                              .extraPautaVotacaoNominal?.uuid,
                        })
                    "
                    @blur="() => enviarTerminoEdicaoCampo"
                    @mudanca-item-procedimental="
                      (payload) =>
                        enviarAtualizacaoCampo(
                          payload.uuidSecaoRoteiro,
                          payload.valor
                        )
                    "
                  />
                  <SecaoDocumento
                    v-if="store.roteiroEmEdicao.roteiro.extraPauta"
                    v-show="store.roteiroEmEdicao.roteiro.extraPauta.isVisivel"
                    :id="store.roteiroEmEdicao.roteiro.extraPauta.uuid"
                    key="extraPauta"
                    v-model="store.roteiroEmEdicao.roteiro.extraPauta"
                    :ancora="store.roteiroEmEdicao.roteiro.extraPauta.uuid"
                    :row="3"
                    :is-apresentando="
                      store.roteiroEmEdicao.roteiro.extraPauta.uuid ===
                      secaoRoteiroEmApresentacao
                    "
                    :em-edicao="
                      estadoSecoesRoteiro.get(
                        store.roteiroEmEdicao.roteiro.extraPauta.uuid
                      )?.emEdicao
                    "
                    :msg-edicao="
                      estadoSecoesRoteiro.get(
                        store.roteiroEmEdicao.roteiro.extraPauta.uuid
                      )?.msgEdicao
                    "
                    :is-loading="processandoExtraPauta"
                    @keyup="
                      () =>
                        enviarAtualizacaoCampo(
                          store.roteiroEmEdicao.roteiro.extraPauta?.uuid,
                          store.roteiroEmEdicao.roteiro.extraPauta?.valor
                        )
                    "
                    @apresentar-secao="
                      () =>
                        enviarMensagemAvancarSlide({
                          uuidSecaoRoteiro:
                            store.roteiroEmEdicao.roteiro.extraPauta?.uuid,
                        })
                    "
                  />
                </template>
              </OrdemDia>
            </template>

            <template #motivo-cancelamento>
              <div class="card mt-4">
                <div class="card-body">
                  <h5 class="card-title">Textos Encerramento</h5>
                  <b-form-select
                    v-model="store.roteiroEmEdicao.roteiro.motivoCancelamento"
                    :options="[
                      {
                        value: MotivoCancelamento.Padrao,
                        text: MotivoCancelamento.Padrao,
                      },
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
            </template>
          </RoteiroForm>
        </div>
      </div>
    </div>
    <MenuRoteiro
      :roteiro-em-edicao="store.roteiroEmEdicao"
      :is-apresentando="isApresentando"
      :processando="processandoMenuLateral"
      @salvar="() => salvar(true)"
      @gerar-pdf="() => (showModal = true)"
      @atualizar-ordem-dia="atualizarOrdemDia"
      @atualizar-oradores="atualizarOradores"
    />
    <b-modal
      v-model="showModal"
      size="xl"
      title="Visualizar PDF"
      hide-footer
    >
      <VisualizadorPDF
        v-if="showModal"
        :roteiro-em-edicao="store.roteiroEmEdicao"
        @download="
          (arquivo) => {
            arquivoService.baixarArquivo(arquivo.titulo, arquivo.conteudo);
          }
        "
      />
    </b-modal>
  </div>
</template>

<style scoped>
.json-viewer {
  margin-top: 20px;
  padding: 10px;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter,
.fade-leave-to

/* .fade-leave-active in <2.1.8 */ {
  opacity: 0;
}
</style>
