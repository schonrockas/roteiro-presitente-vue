<script setup lang="ts">
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import MenuRoteiro from '@/components/MenuRoteiro.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import RoteiroForm from './RoteiroForm.vue';
import {CategoriaOrgao, Reuniao, Sessao} from '@/views/roteiro/domain/roteiro';
import axios, {isUnauthorized, tratarErroPadrao} from '@/plugins/axios';
import arquivoService from '@/services/ArquivoService';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useCustomToast} from '@/utils/messageToast';
import OrdemDia from '@/views/ordemDia/OrdemDia.vue';
import {TipoListaOrador} from '../orador/types/Orador';
import ItemProcedimental from '../ordemDia/ItemProcedimental.vue';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import VisualizadorPDF from '../pdf/VisualizadorPDF.vue';
import AlertBanner from '@/components/AlertBanner.vue';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {Perfil} from '@/models/usuario/negocio/Usuario';
import SeletorComissao from './components/SeletorComissao.vue';
import SeletorReuniao from './components/SeletorReuniao.vue';
import roteiroService from './service/roteiroService';
import ProcedimentalService from '../ordemDia/services/ProcedimentalService';
import {RoteiroPlaceholder} from '../modelos/domain/RoteiroPresidentePlaceholders';
import {useRoteiroWebSocket} from './composables/UseRoteiroWebSocket';

const store = useRoteiroStore();
const {roteiroEmEdicao} = store;
const {salvarRoteiro} = store;

export interface RoteiroProps {
  codRoteiroPresidente?: string;
}

const props = defineProps<RoteiroProps>();
const reuniaoSelecionada = ref<SelectOption>();

const msg = useCustomToast();
const route = useRoute();
const router = useRouter();

const {usuarioLogado} = useUsuarioStore();

// Cadastro | Edição
const processandoMenuLateral = ref(false);
const processandoObterRoteiro = ref(false);
const processandoOrdemDia = ref(false);
const processandoInversaoPauta = ref(false);
const processandoInversaoOrdemTrabalho = ref(false);

const isEdicao = computed(() => {
  return !!route.params.codRoteiroPresidente;
});

const obterRoteiroParaEdicao = (): void => {
  processandoObterRoteiro.value = true;
  axios
    .get<RoteiroPresidente>(`/v1/roteiros/${props.codRoteiroPresidente}`)
    .then(({data}) => {
      Object.assign(roteiroEmEdicao, data);
      if (data.reuniaoSelecionada) {
        reuniaoSelecionada.value = data.reuniaoSelecionada;
      }
    })
    .catch((error) => {
      msg.showError(tratarErroPadrao(error));
    })
    .finally(() => (processandoObterRoteiro.value = false));
};

const obterProcedimentaisComissoes = (): void => {
  processandoInversaoPauta.value = true;
  processandoInversaoOrdemTrabalho.value = true;

  ProcedimentalService.loadOrdemTrabalho(
    roteiroEmEdicao.reuniaoSelecionada?.value ?? '',
    roteiroEmEdicao.roteiro.uuid ?? ''
  )
    .then((ordemTrabalhoDTO) => {
      if (ordemTrabalhoDTO.autoresOrdemTrabalho.length > 0) {
        roteiroEmEdicao.roteiro.ordemTrabalho.valor =
          roteiroEmEdicao.roteiro.ordemTrabalho.valor.replace(
            RoteiroPlaceholder.autorOrdemTrabalho,
            ordemTrabalhoDTO.autoresOrdemTrabalho.join(', ')
          );
        roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel = true;
        roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal =
          ordemTrabalhoDTO.ordemTrabalhoNominal;
      } else {
        roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel = false;
      }
    })
    .catch((error) => {
      msg.showError(error);
    })
    .finally(() => {
      processandoInversaoOrdemTrabalho.value = false;
    });

  ProcedimentalService.loadInversaoPauta(
    roteiroEmEdicao.reuniaoSelecionada?.value ?? ''
  )
    .then((inversaoPautaTable) => {
      if (inversaoPautaTable) {
        roteiroEmEdicao.roteiro.inversaoPauta.valor =
          roteiroEmEdicao.roteiro.inversaoPauta.valor.replace(
            RoteiroPlaceholder.inversaoPauta,
            inversaoPautaTable
          );
        roteiroEmEdicao.roteiro.inversaoPauta.isVisivel = true;
      } else {
        roteiroEmEdicao.roteiro.inversaoPauta.isVisivel = false;
      }
    })
    .catch((error) => {
      msg.showError(error);
    })
    .finally(() => {
      processandoInversaoPauta.value = false;
    });
};

const atualizarReuniao = async (): Promise<void> => {
  try {
    processandoOrdemDia.value = true;
    axios
      .get<Sessao[]>(
        `/v1/ordemDia/orgao/${roteiroEmEdicao.codOrgao}/reuniao/${roteiroEmEdicao.reuniaoSelecionada?.value}`
      )
      .then(({data}) => {
        roteiroEmEdicao.mergeOrdemDia(data);
      })
      .catch((error) => msg.showError(tratarErroPadrao(error)))
      .finally(() => (processandoOrdemDia.value = false));

    axios
      .get<Reuniao>(`/v1/reunioes/${roteiroEmEdicao.reuniaoSelecionada?.value}`)
      .then(({data}) => {
        roteiroEmEdicao.substituirPlaceholders(data);
      })
      .catch((error) => msg.showError(tratarErroPadrao(error)));

    if (roteiroEmEdicao.codOrgao !== CategoriaOrgao.Plenario) {
      await nextTick();
      obterProcedimentaisComissoes();
    }
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  }
};

const salvar = (showMessage: boolean, resolve?: () => void): void => {
  if (
    usuarioLogado?.getPerfilAtivo() !== Perfil.PLENARIO.id &&
    (roteiroEmEdicao.codOrgao === CategoriaOrgao.Comissao ||
      roteiroEmEdicao.codOrgao === CategoriaOrgao.ComissaoTemporaria)
  ) {
    msg.showError('Você deve selecionar uma comissão antes de salvar!');
    return;
  }
  processandoMenuLateral.value = true;
  salvarRoteiro()
    .then((data) => {
      if (!isEdicao.value) {
        router.push(`/${data}`);
      }
      if (showMessage) {
        msg.showSuccess('Roteiro salvo com sucesso');
      }
      resolve?.();
    })
    .catch((error) => {
      msg.showError(tratarErroPadrao(error));
    })
    .finally(() => {
      processandoMenuLateral.value = false;
    });
};

// Comunicação web socket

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
} = useRoteiroWebSocket(roteiroEmEdicao, isEdicao);

//----- FIM lógica websocket. ------
const enviarTerminoEdicaoCampo = (): void => {
  if (isEdicao.value) {
    salvar(false);
  }
};

const showModal = ref<boolean>(false);

const atualizarOrdemDia = async (): Promise<void> => {
  processandoMenuLateral.value = true;
  processandoOrdemDia.value = true;
  try {
    const {data} = await axios.get(
      `/v1/roteiros/${roteiroEmEdicao.codRoteiroPresidente}/ordemDia`
    );
    roteiroEmEdicao.mergeOrdemDia(data);
    enviarMensagemAtualizarSlides();
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoMenuLateral.value = false;
    processandoOrdemDia.value = false;
  }
};

const ordemDiaComponent = useTemplateRef('ordemDia');

const atualizarOradores = async (): Promise<void> => {
  if (ordemDiaComponent.value) {
    processandoMenuLateral.value = true;
    processandoOrdemDia.value = true;
    await ordemDiaComponent.value.atualizarOradores();
    processandoMenuLateral.value = false;
    processandoOrdemDia.value = false;
  }
};
let pingIntervalId: ReturnType<typeof setInterval>;

//Mounted | Unmounted
onMounted(async () => {
  if (isEdicao.value) {
    obterRoteiroParaEdicao();
    roteiroEmEdicao.codRoteiroPresidente = props.codRoteiroPresidente || null;
    if (roteiroEmEdicao.codRoteiroPresidente) {
      setupWebSocketConnection();
    }
  } else {
    obterRoteiroOrgao();
  }
  checkServiceStatus();
  pingIntervalId = setInterval(checkServiceStatus, 10000); // Verifica a cada 10 segundos
});

onBeforeUnmount(() => {
  store.$reset();
  cleanupWebSocket();
  if (pingIntervalId) {
    clearInterval(pingIntervalId);
  }
});

const isServiceDown = ref(false);

const checkServiceStatus = async (): Promise<void> => {
  axios
    .get('/api/ping')
    .then(() => {
      isServiceDown.value = false;
    })
    .catch((error) => {
      if (!isUnauthorized(error)) {
        isServiceDown.value = true;
      }
    });
};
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
const obterRoteiroOrgao = async (): Promise<void> => {
  if (!usuarioLogado) return;
  try {
    processandoObterRoteiro.value = true;
    const data = await roteiroService.obterRoteiroOrgao(
      usuarioLogado.getPerfilAtivo()
    );
    store.$reset();
    Object.assign(roteiroEmEdicao, data);
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoObterRoteiro.value = false;
  }
};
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
            v-model="roteiroEmEdicao.roteiro"
            :secao-roteiro-em-apresentacao="secaoRoteiroEmApresentacao"
            :is-edicao="isEdicao"
            :processando-inversao-pauta="processandoInversaoPauta"
            :processando-inversao-ordem-trabalho="
              processandoInversaoOrdemTrabalho
            "
            @atualizar-reuniao="atualizarReuniao"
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
              <InputEditavel
                v-model="roteiroEmEdicao.roteiro.apelido.valor"
                class="mb-2 mt-4"
                @keyup="
                  () =>
                    enviarAtualizacaoCampo(
                      roteiroEmEdicao.roteiro.apelido.uuid,
                      roteiroEmEdicao.roteiro.apelido.valor
                    )
                "
              />
            </template>
            <template #seletor-comissao>
              <SeletorComissao
                v-model="roteiroEmEdicao.codOrgao"
                :usuario-logado="usuarioLogado"
              />
            </template>
            <template #seletor-reuniao>
              <SeletorReuniao
                v-model="roteiroEmEdicao.reuniaoSelecionada"
                :cod-orgao="roteiroEmEdicao.codOrgao"
                @atualizar-reuniao="atualizarReuniao"
              />
            </template>

            <template #ordem-trabalho>
              <ItemProcedimental
                v-if="roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal"
                :id="roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal.uuid"
                v-model="roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal"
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
                        roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal
                          ?.uuid,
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

            <template #ordem-dia>
              <OrdemDia
                ref="ordemDia"
                v-model="roteiroEmEdicao.roteiro.ordemDia"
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
                    v-if="
                      store.roteiroEmEdicao.roteiro.ordemDia.length > 0 &&
                      store.roteiroEmEdicao.roteiro.introducaoOrdemDia
                    "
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
                </template>
              </OrdemDia>
            </template>
          </RoteiroForm>
        </div>
      </div>
    </div>
    <MenuRoteiro
      :roteiro-em-edicao="roteiroEmEdicao"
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
        :roteiro-em-edicao="roteiroEmEdicao"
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
