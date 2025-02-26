<script setup lang="ts">
import AutocompleteAsync, {
  SelectOption,
} from '@/components/AutocompleteAsync.vue';
import InputEditavel from '@/components/InputEditavel.vue';
import MenuRoteiro from '@/components/MenuRoteiro.vue';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {useOradorWs} from '@/composables/useOradorWs';
import {useOrdemDiaWs} from '@/composables/useOrdemDiaWs';
import {useProcedimentalWs} from '@/composables/useProcedimentalWs';
import {useRoteiroEdicaoWs} from '@/composables/useRoteiroEdicaoWs';
import {useSecaoAvulsaOrdemDiaWs} from '@/composables/useSecaoAvulsaOrdemDiaWs';
import {useSecaoAvulsaWs} from '@/composables/useSecaoAvulsaWs';
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {v4 as uuidv4} from 'uuid';
import {
  MotivoCancelamento,
  TextoCancelamento,
  TextoInversaoPauta,
} from '@/core/textoPadraoEnum';
import {
  CategoriaOrgao,
  PosSecaoAvulsaoRoteiro,
  Sessao,
  TipoEncerramento,
} from '@/views/roteiro/domain/roteiro';
import axios, {isUnauthorized, tratarErroPadrao} from '@/plugins/axios';
import arquivoService from '@/services/ArquivoService';
import WebSocketService from '@/services/WebsocketService';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useCustomToast} from '@/utils/messageToast';
import OrdemDia from '@/views/ordemDia/OrdemDia.vue';
import {
  computed,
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
import {useAtualizarOradoresWs} from '@/composables/useAtualizarOradoresWs';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {Perfil} from '@/models/usuario/negocio/Usuario';

const store = useRoteiroStore();
const {roteiroEmEdicao} = store;
const {salvarRoteiro} = store;
const sessionId = ref('');

export interface RoteiroProps {
  codRoteiroPresidente?: number;
}

const props = defineProps<RoteiroProps>();
const reuniaoSelecionada = ref<SelectOption>();

const msg = useCustomToast();
const route = useRoute();
const router = useRouter();

// Cadastro | Edição
const processandoMenuLateral = ref(false);
const processandoObterRoteiro = ref(false);
const processandoOrdemDia = ref(false);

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
    if (roteiroEmEdicao.codOrgao !== CategoriaOrgao.Plenario) {
      loadInversaoPauta(roteiroEmEdicao.reuniaoSelecionada?.value ?? '');
      loadOrdemTrabalho(roteiroEmEdicao.reuniaoSelecionada?.value ?? '');
    }
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  }
};

const formatarMotivoCancelamento = (): void => {
  if (roteiroEmEdicao.roteiro.motivoCancelamento && roteiroEmEdicao.roteiro) {
    roteiroEmEdicao.roteiro.encerramento.valor =
      TextoCancelamento[roteiroEmEdicao.roteiro.motivoCancelamento];
  }
  if (isEdicao.value) {
    enviarAtualizacaoCampo(
      roteiroEmEdicao.roteiro.encerramento.uuid,
      roteiroEmEdicao.roteiro.encerramento.valor
    );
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



const loadOrdemTrabalho = async (codReuniao: string): Promise<void> => {
  processandoMenuLateral.value = true;

  try {
    const { data } = await axios.get<string | null>(`/v1/reunioes/procedimental/${codReuniao}`);

    if (data) {
      if (!roteiroEmEdicao.roteiro.ordemTrabalho) {
        roteiroEmEdicao.roteiro.ordemTrabalho = {
          titulo: 'Alteração da ordem dos trabalhos',
          isVisivel: true,
          uuid: uuidv4(),
          valor: 'REQUERIMENTO DE ALTERAÇÃO DA ORDEM DOS TRABALHO DO(A) ' + data,
        };
      } else {
        roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel = true;
        roteiroEmEdicao.roteiro.ordemTrabalho.valor = data; 
      }
    } else {
      if (roteiroEmEdicao.roteiro.ordemTrabalho) {
        roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel = false;
        roteiroEmEdicao.roteiro.ordemTrabalho.valor = '';
      }
    }
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoMenuLateral.value = false;
  }
};



const loadInversaoPauta = (codReuniao: string): void => {
  roteiroEmEdicao.roteiro.inversaoPauta.valor =
    'NENHUMA INVERSÃO DE PAUTA FOI ENCONTRADA';

  processandoMenuLateral.value = true;
  axios
    .get(`/v1/reunioes/inversaoPauta/${codReuniao}`)
    .then(({data}) => {
      if (data.length > 0) {
        const formattedData = data
          .map(
            (item) =>
              `• DO DEP. ${item.nomeAutor}, PARA O ${item.item} ; PROPOSIÇÃO: ${item.proposicao};\n`
          )
          .join('');

        roteiroEmEdicao.roteiro.inversaoPauta.valor =
          TextoInversaoPauta.padrao.replace('{inversaoPauta}', formattedData);
      }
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
  contador,
  emEdicao,
  resetarEstadoSecoesRoteiro,
  setarSessionId,
} = useEstadoEdicaoSimultanea();

const {usuarioLogado} = useUsuarioStore();

const {enviarAtualizacaoCampo, handleMensagemRoteiro, topicoRoteiroCampo} =
  useRoteiroEdicaoWs(roteiroEmEdicao, sessionId);

const {
  enviarAtualizacaoSecaoAvulsa,
  handleMensagemSecaoAvulsa,
  topicoSecaoAvulsaExcluir,
  handleExclusaoSecaoAvulsa,
  enviarExclusaoSecaoAvulsa,
  topicoSecaoAvulsa,
} = useSecaoAvulsaWs(roteiroEmEdicao, sessionId);

const {handleMensagemOrdemDia, enviarAtualizacaoOrdemDia, topicoOrdemDia} =
  useOrdemDiaWs(roteiroEmEdicao, sessionId);

const {
  enviarAtualizacaoSecaoAvulsaOrdemDia,
  handleMensagemOrdemDiaSecaoAvulsa,
  topicoSecaoAvulsaOrdemDia,
  topicoExclusaoSecaoAvulsaOrdemDia,
  handleExcluirSecaoOrdemDia,
  enviarExclusaoSecaoAvulsaOrdemDia,
} = useSecaoAvulsaOrdemDiaWs(roteiroEmEdicao, sessionId);

const {
  enviarAtualizacaoProcedimental,
  handleMensagemProcedimental,
  topicoProcedimental,
} = useProcedimentalWs(roteiroEmEdicao, sessionId);

const {
  isApresentando,
  secaoRoteiroEmApresentacao,
  enviarMensagemAvancarSlide,
  handleMensagemApresentacao,
  topicoApresentacao,
  $resetCamposApresentacao,
  enviarMensagemAck,
  enviarMensagemAtualizarSlides,
} = useHandleApresentacao(roteiroEmEdicao);

const {handleMessagemOrador, topicoOrador} = useOradorWs(
  roteiroEmEdicao,
  sessionId
);

const {
  topicoAtualizarOradores,
  enviarMensagemAtualizarOradores,
  handleMessagemAtualizarOradores,
} = useAtualizarOradoresWs(roteiroEmEdicao, sessionId);

const {topicoVisibilidade, handleMensagemVisibilidade} =
  useVisibilidade(roteiroEmEdicao);

watch(contador, (novoValor) => {
  if (emEdicao.value && novoValor >= 5) {
    contador.value = 0;
    emEdicao.value = false;
    resetarEstadoSecoesRoteiro();
  }
});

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
let intervalId;
let pingIntervalId: ReturnType<typeof setInterval>;

//Mounted | Unmounted
onMounted(async () => {
  if (isEdicao.value) {
    obterRoteiroParaEdicao();
    roteiroEmEdicao.codRoteiroPresidente = props.codRoteiroPresidente || null;
    if (roteiroEmEdicao.codRoteiroPresidente) {
      WebSocketService.connect()
        .then((id) => {
          sessionId.value = id;
          setarSessionId(sessionId.value);
          WebSocketService.subscribe(
            topicoRoteiroCampo.value,
            handleMensagemRoteiro
          );
          WebSocketService.subscribe(
            topicoOrdemDia.value,
            handleMensagemOrdemDia
          );
          WebSocketService.subscribe(
            topicoSecaoAvulsa.value,
            handleMensagemSecaoAvulsa
          );
          WebSocketService.subscribe(
            topicoSecaoAvulsaOrdemDia.value,
            handleMensagemOrdemDiaSecaoAvulsa
          );
          WebSocketService.subscribe(
            topicoProcedimental.value,
            handleMensagemProcedimental
          );
          WebSocketService.subscribe(
            topicoApresentacao.value,
            handleMensagemApresentacao
          );
          WebSocketService.subscribe(topicoOrador.value, handleMessagemOrador);
          WebSocketService.subscribe(
            topicoSecaoAvulsaExcluir.value,
            handleExclusaoSecaoAvulsa
          );
          WebSocketService.subscribe(
            topicoExclusaoSecaoAvulsaOrdemDia.value,
            handleExcluirSecaoOrdemDia
          );
          WebSocketService.subscribe(
            topicoVisibilidade.value,
            handleMensagemVisibilidade
          );
          WebSocketService.subscribe(
            topicoAtualizarOradores.value,
            handleMessagemAtualizarOradores
          );
          enviarMensagemAck();
        })
        .catch(() => {
          msg.showError('Erro ao tentar estabelecer conexão via websocket.');
        });
      intervalId = setInterval(() => {
        if (emEdicao.value) {
          contador.value += 1;
        }
      }, 1000);
    }
  } else {
    obterRoteiroOrgao();
  }
  checkServiceStatus();
  pingIntervalId = setInterval(checkServiceStatus, 10000); // Verifica a cada 10 segundos
});

onBeforeUnmount(() => {
  store.$reset();
  $resetCamposApresentacao();
  WebSocketService.disconnect();
  if (intervalId) {
    clearInterval(intervalId);
  }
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
  try {
    processandoObterRoteiro.value = true;
    const {data} = await axios.get(
      `/v1/roteiros/orgao/${usuarioLogado?.getPerfilAtivo()}`
    );
    store.$reset();
    Object.assign(roteiroEmEdicao, data);
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoObterRoteiro.value = false;
  }
};

const setCodOgaoComissaoTemp = (): void => {
  if (roteiroEmEdicao.comissaoSelecionada?.value) {
    roteiroEmEdicao.codOrgao = Number(
      roteiroEmEdicao.comissaoSelecionada.value
    );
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
                v-if="
                  usuarioLogado?.getPerfilAtivo() ==
                  Perfil.COMISSAO_TEMPORARIA.id
                "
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
                @selecionado="atualizarReuniao"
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
                roteiroEmEdicao.roteiro.abertura.uuid ===
                secaoRoteiroEmApresentacao
              "
              :em-edicao="
                estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.abertura.uuid)
                  ?.emEdicao
              "
              :msg-edicao="
                estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.abertura.uuid)
                  ?.msgEdicao
              "
              @keyup="
                () =>
                  enviarAtualizacaoCampo(
                    roteiroEmEdicao.roteiro.abertura.uuid,
                    roteiroEmEdicao.roteiro.abertura.valor
                  )
              "
              @apresentar-secao="
                () =>
                  enviarMensagemAvancarSlide({
                    uuidSecaoRoteiro: roteiroEmEdicao.roteiro.abertura.uuid,
                  })
              "
              @blur="() => enviarTerminoEdicaoCampo()"
            />

            <SecaoAvulsa
              :key="roteiroEmEdicao.roteiro.abertura.uuid"
              v-model="
                roteiroEmEdicao.roteiro.secoesAvulsas[
                  PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
                ]
              "
              @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="
                (secaoAvulsa) =>
                  enviarAtualizacaoSecaoAvulsa(
                    secaoAvulsa,
                    PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
                  )
              "
              @nova-secao="
                (secaoAvulsa) => {
                  salvar(false, () =>
                    enviarAtualizacaoSecaoAvulsa(
                      secaoAvulsa,
                      PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
                    )
                  );
                }
              "
              @remove="
                ({indiceSecao, uuid}) => {
                  salvar(false, () =>
                    enviarExclusaoSecaoAvulsa(
                      indiceSecao,
                      uuid,
                      PosSecaoAvulsaoRoteiro.SECOES_ABERTURA
                    )
                  );
                }
              "
            />

            <SecaoDocumento
              v-if="roteiroEmEdicao.roteiro.ordemTrabalho && roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel"
              v-show="roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel"
              :id="roteiroEmEdicao.roteiro.ordemTrabalho?.uuid"
              key="ordemTrabalho"
              v-model="roteiroEmEdicao.roteiro.ordemTrabalho"
              :ancora="roteiroEmEdicao.roteiro.ordemTrabalho?.uuid"
              :is-apresentando="
                roteiroEmEdicao.roteiro.ordemTrabalho?.uuid === secaoRoteiroEmApresentacao
              "
              :em-edicao="
                estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.ordemTrabalho?.uuid)?.emEdicao
              "
              :msg-edicao="
                estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.ordemTrabalho?.uuid)?.msgEdicao
              "
              @keyup="
                () =>
                  enviarAtualizacaoCampo(
                    roteiroEmEdicao.roteiro.ordemTrabalho?.uuid,
                    roteiroEmEdicao.roteiro.ordemTrabalho?.valor
                  )
              "
              @apresentar-secao="
                () =>
                  enviarMensagemAvancarSlide({
                    uuidSecaoRoteiro: roteiroEmEdicao.roteiro.ordemTrabalho?.uuid,
                  })
              "
              @blur="() => enviarTerminoEdicaoCampo()"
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
                estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.atas.uuid)
                  ?.emEdicao
              "
              :msg-edicao="
                estadoSecoesRoteiro.get(roteiroEmEdicao.roteiro.atas.uuid)
                  ?.msgEdicao
              "
              @keyup="
                () =>
                  enviarAtualizacaoCampo(
                    roteiroEmEdicao.roteiro.atas.uuid,
                    roteiroEmEdicao.roteiro.atas.valor
                  )
              "
              @apresentar-secao="
                () =>
                  enviarMensagemAvancarSlide({
                    uuidSecaoRoteiro: roteiroEmEdicao.roteiro.atas.uuid,
                  })
              "
              @blur="() => enviarTerminoEdicaoCampo()"
            />

            <SecaoAvulsa
              :key="roteiroEmEdicao.roteiro.atas.uuid"
              v-model="
                roteiroEmEdicao.roteiro.secoesAvulsas[
                  PosSecaoAvulsaoRoteiro.SECOES_ATAS
                ]
              "
              @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="
                (secaoAvulsa) =>
                  enviarAtualizacaoSecaoAvulsa(
                    secaoAvulsa,
                    PosSecaoAvulsaoRoteiro.SECOES_ATAS
                  )
              "
              @nova-secao="
                (secaoAvulsa) => {
                  salvar(false, () =>
                    enviarAtualizacaoSecaoAvulsa(
                      secaoAvulsa,
                      PosSecaoAvulsaoRoteiro.SECOES_ATAS
                    )
                  );
                }
              "
              @remove="
                ({indiceSecao, uuid}) =>
                  enviarExclusaoSecaoAvulsa(
                    indiceSecao,
                    uuid,
                    PosSecaoAvulsaoRoteiro.SECOES_ATAS
                  )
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
                estadoSecoesRoteiro.get(
                  roteiroEmEdicao.roteiro.inversaoPauta.uuid
                )?.emEdicao
              "
              :msg-edicao="
                estadoSecoesRoteiro.get(
                  roteiroEmEdicao.roteiro.inversaoPauta.uuid
                )?.msgEdicao
              "
              @keyup="
                () =>
                  enviarAtualizacaoCampo(
                    roteiroEmEdicao.roteiro.inversaoPauta.uuid,
                    roteiroEmEdicao.roteiro.inversaoPauta.valor
                  )
              "
              @apresentar-secao="
                () =>
                  enviarMensagemAvancarSlide({
                    uuidSecaoRoteiro:
                      roteiroEmEdicao.roteiro.inversaoPauta.uuid,
                  })
              "
              @blur="() => enviarTerminoEdicaoCampo()"
            />

            <SecaoAvulsa
              v-if="roteiroEmEdicao.roteiro.inversaoPauta"
              :key="roteiroEmEdicao.roteiro.inversaoPauta.uuid"
              v-model="
                roteiroEmEdicao.roteiro.secoesAvulsas[
                  PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
                ]
              "
              @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="
                (secaoAvulsa) =>
                  enviarAtualizacaoSecaoAvulsa(
                    secaoAvulsa,
                    PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
                  )
              "
              @nova-secao="
                (secaoAvulsa) => {
                  salvar(false, () =>
                    enviarAtualizacaoSecaoAvulsa(
                      secaoAvulsa,
                      PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
                    )
                  );
                }
              "
              @remove="
                ({indiceSecao, uuid}) => {
                  salvar(false, () =>
                    enviarExclusaoSecaoAvulsa(
                      indiceSecao,
                      uuid,
                      PosSecaoAvulsaoRoteiro.SECOES_INVERSAO_PAUTA
                    )
                  );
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
                roteiroEmEdicao.roteiro.expediente.uuid ===
                secaoRoteiroEmApresentacao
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
                    ? enviarAtualizacaoCampo(
                        roteiroEmEdicao.roteiro.expediente.uuid,
                        roteiroEmEdicao.roteiro.expediente.valor
                      )
                    : null
              "
              @apresentar-secao="
                () =>
                  enviarMensagemAvancarSlide({
                    uuidSecaoRoteiro: roteiroEmEdicao.roteiro.expediente?.uuid,
                  })
              "
              @blur="() => enviarTerminoEdicaoCampo()"
            />

            <SecaoDocumento
              v-if="roteiroEmEdicao.roteiro.linkExpediente"
              v-show="roteiroEmEdicao.roteiro.linkExpediente.isVisivel"
              :id="roteiroEmEdicao.roteiro.linkExpediente.uuid"
              key="linkExpediente"
              v-model="roteiroEmEdicao.roteiro.linkExpediente"
              :ancora="roteiroEmEdicao.roteiro.linkExpediente.uuid"
              :is-apresentando="
                roteiroEmEdicao.roteiro.expediente?.uuid ===
                secaoRoteiroEmApresentacao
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
                    estadoSecoesRoteiro.get(
                      roteiroEmEdicao.roteiro.linkExpediente.uuid
                    )?.emEdicao
                  "
                  :msg-edicao="
                    estadoSecoesRoteiro.get(
                      roteiroEmEdicao.roteiro.linkExpediente.uuid
                    )?.msgEdicao
                  "
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @apresentar-secao="
                    () =>
                      enviarMensagemAvancarSlide({
                        uuidSecaoRoteiro:
                          roteiroEmEdicao.roteiro.expediente?.uuid,
                      })
                  "
                  @keyup="
                    () =>
                      roteiroEmEdicao.roteiro.linkExpediente
                        ? enviarAtualizacaoCampo(
                            roteiroEmEdicao.roteiro.linkExpediente.uuid,
                            roteiroEmEdicao.roteiro.linkExpediente.valor
                          )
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
                estadoSecoesRoteiro.get(
                  roteiroEmEdicao.roteiro.brevesComunicacoes.uuid
                )?.emEdicao
              "
              :msg-edicao="
                estadoSecoesRoteiro.get(
                  roteiroEmEdicao.roteiro.brevesComunicacoes.uuid
                )?.msgEdicao
              "
              @keyup="
                () =>
                  roteiroEmEdicao.roteiro.brevesComunicacoes
                    ? enviarAtualizacaoCampo(
                        roteiroEmEdicao.roteiro.brevesComunicacoes.uuid,
                        roteiroEmEdicao.roteiro.brevesComunicacoes.valor
                      )
                    : null
              "
              @apresentar-secao="
                () =>
                  enviarMensagemAvancarSlide({
                    uuidSecaoRoteiro:
                      roteiroEmEdicao.roteiro.brevesComunicacoes?.uuid,
                  })
              "
              @blur="() => enviarTerminoEdicaoCampo()"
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
              @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="
                (secaoAvulsa) =>
                  enviarAtualizacaoSecaoAvulsa(
                    secaoAvulsa,
                    PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE
                  )
              "
              @nova-secao="
                (secaoAvulsa) => {
                  salvar(false, () =>
                    enviarAtualizacaoSecaoAvulsa(
                      secaoAvulsa,
                      PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE
                    )
                  );
                }
              "
              @remove="
                ({indiceSecao, uuid}) => {
                  salvar(false, () =>
                    enviarExclusaoSecaoAvulsa(
                      indiceSecao,
                      uuid,
                      PosSecaoAvulsaoRoteiro.SECOES_EXPEDIENTE
                    )
                  );
                }
              "
            />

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
                        store.roteiroEmEdicao.roteiro.introducaoOrdemDia?.uuid,
                        store.roteiroEmEdicao.roteiro.introducaoOrdemDia?.valor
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
                          enviarAtualizacaoCampo(
                            'tipoCancelamento',
                            'tipoCancelamento'
                          )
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
                          enviarAtualizacaoCampo(
                            'tipoCancelamento',
                            'tipoCancelamento'
                          )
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
                  estadoSecoesRoteiro.get(
                    roteiroEmEdicao.roteiro.encerramento.uuid
                  )?.emEdicao
                "
                :msg-edicao="
                  estadoSecoesRoteiro.get(
                    roteiroEmEdicao.roteiro.encerramento.uuid
                  )?.msgEdicao
                "
                @blur="() => enviarTerminoEdicaoCampo()"
                @keyup="
                  () =>
                    enviarAtualizacaoCampo(
                      roteiroEmEdicao.roteiro.encerramento.uuid,
                      roteiroEmEdicao.roteiro.encerramento.valor
                    )
                "
                @apresentar-secao="
                  () =>
                    enviarMensagemAvancarSlide({
                      uuidSecaoRoteiro:
                        roteiroEmEdicao.roteiro.encerramento.uuid,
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
              @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="
                (codigo) =>
                  enviarAtualizacaoSecaoAvulsa(
                    codigo,
                    PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
                  )
              "
              @nova-secao="
                (secaoAvulsa) => {
                  salvar(false, () =>
                    enviarAtualizacaoSecaoAvulsa(
                      secaoAvulsa,
                      PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
                    )
                  );
                }
              "
              @remove="
                ({indiceSecao, uuid}) => {
                  salvar(false, () =>
                    enviarExclusaoSecaoAvulsa(
                      indiceSecao,
                      uuid,
                      PosSecaoAvulsaoRoteiro.SECOES_ENCERRAMENTO
                    )
                  );
                }
              "
            />
          </div>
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
