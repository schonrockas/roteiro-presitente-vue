<script setup lang="ts">
import AutocompleteAsync, { SelectOption } from '@/components/AutocompleteAsync.vue';
import InputEditavel from '@/components/InputEditavel.vue';
import MenuRoteiro from '@/components/MenuRoteiro.vue';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import { useEstadoEdicaoSimultanea } from '@/composables/useEstadoEdicaoSimultanea';
import { useHandleApresentacao } from '@/composables/useHandleApresentacao';
import { useOradorWs } from '@/composables/useOradorWs';
import { useOrdemDiaWs } from '@/composables/useOrdemDiaWs';
import { useProcedimentalWs } from '@/composables/useProcedimentalWs';
import { useRoteiroEdicaoWs } from '@/composables/useRoteiroEdicaoWs';
import { useSecaoAvulsaOrdemDiaWs } from '@/composables/useSecaoAvulsaOrdemDiaWs';
import { useSecaoAvulsaWs } from '@/composables/useSecaoAvulsaWs';
import { useVisibilidade } from '@/composables/useVisibilidadeWs';
import { CategoriaOrgao, Reuniao, Sessao, TipoEncerramento } from '@/views/roteiro/domain/roteiro';
import { MotivoCancelamento, TextoCancelamento } from '@/core/textoPadraoEnum';
import axios, { tratarErroPadrao } from '@/plugins/axios';
import arquivoService from '@/services/arquivoService';
import WebSocketService from '@/services/websocketService';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { useCustomToast } from '@/utils/messageToast';
import OrdemDia from '@/views/ordemDia/OrdemDia.vue';
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import VisualizadorPDF from '../pdf/VisualizadorPDF.vue';
import AlertBanner from '@/components/AlertBanner.vue';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';

const store = useRoteiroStore();
const { roteiroEmEdicao } = store;
const sessionId = ref('');

export interface RoteiroProps {
  codRoteiroPresidente?: number
}

const props = defineProps<RoteiroProps>();
const reuniaoSelecionada = ref<SelectOption>();
const motivoCancelamento = ref<SelectOption>();
const codOrgaoSelecionado = ref<number>();

const msg = useCustomToast();
const route = useRoute();
const router = useRouter();

const roteiro = computed(() => {
  return store.roteiroEmEdicao.roteiro;
})

// Cadastro | Edição
const processandoMenuLateral = ref(false);
const processandoObterRoteiro = ref(false);
const processandoOrdemDia = ref(false);

const isEdicao = computed(() => {
  return !!route.params.codRoteiroPresidente
});

const obterRoteiroParaEdicao = () => {
  processandoObterRoteiro.value = true;
  axios.get<RoteiroPresidente>(`/v1/roteiros/${props.codRoteiroPresidente}`)
    .then(({ data }) => {
      Object.assign(roteiroEmEdicao, data);
      if (data.reuniaoSelecionada) {
        reuniaoSelecionada.value = data.reuniaoSelecionada;
      }
    }).catch((error) => {
      msg.showError(tratarErroPadrao(error));
    }).finally(() => processandoObterRoteiro.value = false);
}

const atualizarReuniao = async () => {
  try {
    processandoOrdemDia.value = true;
    axios.get<Sessao[]>(`/v1/ordemDia/orgao/${roteiroEmEdicao.codOrgao}/reuniao/${roteiroEmEdicao.reuniaoSelecionada?.value}`)
      .then(({ data }) => {
        roteiroEmEdicao.mergeOrdemDia(data);
      }).catch(error => msg.showError(tratarErroPadrao(error)))
      .finally(() => processandoOrdemDia.value = false);

  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  }
}

const formatarMotivoCancelamento = () => {
  if (motivoCancelamento.value && !isEdicao.value && roteiro) {
    roteiro.encerramento.valor = TextoCancelamento[motivoCancelamento.value.value];
  }
  if (isEdicao.value) {
    enviarAtualizacaoMotivoCancelamento(motivoCancelamento.value?.value);
  }
}

const salvar = (showMessage: boolean) => {
  processandoMenuLateral.value = true;
  axios.put("/v1/roteiros", roteiroEmEdicao)
    .then(({ data }) => {
      if (!isEdicao.value) {
        router.push(`/${data}`);
      }
      if (showMessage) {
        msg.showSuccess("Roteiro salvo com sucesso");
      }
    })
    .catch((error) => {
      msg.showError(tratarErroPadrao(error));
    }).finally(() => {
      processandoMenuLateral.value = false;
    });
}

// Comunicação web socket


const { estadoSecoesRoteiro, contador, emEdicao,
  resetarEstadoSecoesRoteiro,
  setarSessionId
} = useEstadoEdicaoSimultanea();

const { enviarAtualizacaoCampo, enviarAtualizacaoMotivoCancelamento, handleMensagemRoteiro, topicoRoteiroCampo } = useRoteiroEdicaoWs(roteiroEmEdicao, sessionId);

const { enviarAtualizacaoSecaoAvulsa,
  handleMensagemSecaoAvulsa, topicoSecaoAvulsaExcluir,
  handleExclusaoSecaoAvulsa, enviarExclusaoSecaoAvulsa, topicoSecaoAvulsa } = useSecaoAvulsaWs(roteiroEmEdicao, sessionId);

const { handleMensagemOrdemDia, enviarAtualizacaoOrdemDia,
  topicoOrdemDia } = useOrdemDiaWs(roteiroEmEdicao, sessionId);

const { enviarAtualizacaoSecaoAvulsaOrdemDia, handleMensagemOrdemDiaSecaoAvulsa,
  topicoSecaoAvulsaOrdemDia, topicoExclusaoSecaoAvulsaOrdemDia, handleExcluirSecaoOrdemDia,
  enviarExclusaoSecaoAvulsaOrdemDia } = useSecaoAvulsaOrdemDiaWs(roteiroEmEdicao, sessionId);

const { enviarAtualizacaoProcedimental,
  handleMensagemProcedimental, topicoProcedimental } = useProcedimentalWs(roteiroEmEdicao, sessionId);

const { isApresentando, secaoRoteiroEmApresentacao, enviarMensagemAvancarSlide,
  handleMensagemApresentacao, topicoApresentacao, $resetCamposApresentacao } = useHandleApresentacao(roteiroEmEdicao);

const { handleMessagemOrador, topicoOrador } = useOradorWs(roteiroEmEdicao, sessionId);

const { topicoVisibilidade, handleMensagemVisibilidade } = useVisibilidade(roteiroEmEdicao);


watch(contador, (novoValor) => {
  if (emEdicao.value && novoValor >= 5) {
    contador.value = 0;
    emEdicao.value = false;
    resetarEstadoSecoesRoteiro();
  }
});


//----- FIM lógica websocket. ------
const enviarTerminoEdicaoCampo = () => {
  if (isEdicao.value) {
    salvar(false);
  }
};

const showModal = ref<boolean>(false);

const atualizarOrdemDia = async () => {
  processandoMenuLateral.value = true;
  processandoOrdemDia.value = true;
  try {
    const { data } = await axios.get(`/v1/roteiros/${roteiroEmEdicao.codRoteiroPresidente}/ordemDia`);
    roteiroEmEdicao.mergeOrdemDia(data);
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoMenuLateral.value = false;
    processandoOrdemDia.value = false;
  }
}
const ordemDiaComponent = useTemplateRef('ordemDia');

const atualizarOradores = async () => {
  if (ordemDiaComponent.value) {
    processandoMenuLateral.value = true;
    processandoOrdemDia.value = true;
    await ordemDiaComponent.value.atualizarOradores();
    processandoMenuLateral.value = false;
    processandoOrdemDia.value = false;

  }
}
let intervalId;

let pingIntervalId: ReturnType<typeof setInterval>;

//Mounted | Unmounted
onMounted(async () => {
  if (isEdicao.value) {
    obterRoteiroParaEdicao();
    roteiroEmEdicao.codRoteiroPresidente = props.codRoteiroPresidente || null;
    if (roteiroEmEdicao.codRoteiroPresidente) {

      sessionId.value = await WebSocketService.connect();
      setarSessionId(sessionId.value);
      WebSocketService.subscribe(topicoRoteiroCampo.value, handleMensagemRoteiro);
      WebSocketService.subscribe(topicoOrdemDia.value, handleMensagemOrdemDia);
      WebSocketService.subscribe(topicoSecaoAvulsa.value, handleMensagemSecaoAvulsa);
      WebSocketService.subscribe(topicoSecaoAvulsaOrdemDia.value, handleMensagemOrdemDiaSecaoAvulsa);
      WebSocketService.subscribe(topicoProcedimental.value, handleMensagemProcedimental);
      WebSocketService.subscribe(topicoApresentacao.value, handleMensagemApresentacao);
      WebSocketService.subscribe(topicoOrador.value, handleMessagemOrador);
      WebSocketService.subscribe(topicoSecaoAvulsaExcluir.value, handleExclusaoSecaoAvulsa);
      WebSocketService.subscribe(topicoExclusaoSecaoAvulsaOrdemDia.value, handleExcluirSecaoOrdemDia);
      WebSocketService.subscribe(topicoVisibilidade.value, handleMensagemVisibilidade);
      intervalId = setInterval(() => {
        if (emEdicao.value) {
          contador.value += 1;
        }
      }, 1000);

    }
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
});

const isServiceDown = ref(false);

const checkServiceStatus = async () => {
  try {
    await axios.get('/api/ping');
    isServiceDown.value = false;
  } catch (error) {
    isServiceDown.value = true;
  }
};
const obterRoteiroOrgao = async () => {
  try{
    processandoObterRoteiro.value = true;
    const {data} = await axios.get(`/v1/roteiros/orgao/${codOrgaoSelecionado.value}`);
    store.$reset();
    Object.assign(roteiroEmEdicao, data);
  } catch (error){
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoObterRoteiro.value = false;
  }

}

</script>

<template>
  <AlertBanner :show="isServiceDown" />
  <div>
    
    <div class="row">
      <div class="col-9 mt-4 overflow-y-auto menu-items">
        
        <div class="card" v-if="!roteiroEmEdicao.codRoteiroPresidente">
          <div class="card-body">
            <h5 class="card-title">Orgão <span class="text-danger">*</span></h5>
            <div>
              <BFormRadio v-model="codOrgaoSelecionado" name="tipoOrgao" 
                         :value="CategoriaOrgao.Plenario" @change="obterRoteiroOrgao">Plenário
              </BFormRadio>
              <BFormRadio v-model="codOrgaoSelecionado" name="tipoOrgao" 
                         :value="CategoriaOrgao.Comissao" @change="obterRoteiroOrgao">Comissão
              </BFormRadio>
            </div>
          </div>
        </div>

        <div v-if="processandoObterRoteiro" class="d-flex justify-content-center mt-4">
          <BSpinner variant="success" />
        </div>
        <div v-if="roteiroEmEdicao.codOrgao && !processandoObterRoteiro">

          <InputEditavel class="mb-2 mt-4" 
            v-model="roteiro.apelido.valor" 
            @keyup="() => enviarAtualizacaoCampo(roteiro.apelido.uuid, roteiro.apelido.valor)" 
          />

          <div class="card mt-4 p-2">
            <h5 class="card-title">Sessão/Reunião</h5>
            <div class="card-body">
              <AutocompleteAsync id="plenario-reuniao" @selecionado="atualizarReuniao"
                :api-url='`/v1/reunioes/${roteiroEmEdicao.codOrgao}/selectOptions`'
                v-model="roteiroEmEdicao.reuniaoSelecionada" />
            </div>
          </div>

          <div class="card mt-4 p-2">
            <h5 class="card-title">Seções do Documento</h5>

            <SecaoDocumento v-show="roteiro.abertura.isVisivel" key="abertura"
              :id="roteiro.abertura.uuid" :ancora="roteiro.abertura.uuid"
              :titulo="roteiro.abertura.titulo"
              :is-apresentando="roteiro.abertura.uuid === secaoRoteiroEmApresentacao"
              :em-edicao="estadoSecoesRoteiro.get(roteiro.abertura.uuid)?.emEdicao"
              :msg-edicao="estadoSecoesRoteiro.get(roteiro.abertura.uuid)?.msgEdicao"
              v-model="roteiro.abertura.valor"
              @keyup="() => enviarAtualizacaoCampo(roteiro.abertura.uuid, roteiro.abertura.valor)"
              @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.abertura.uuid})"
              @blur="() => enviarTerminoEdicaoCampo()" />

            <SecaoAvulsa :estado-edicao="estadoSecoesRoteiro" @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="(secaoAvulsa) => enviarAtualizacaoSecaoAvulsa(secaoAvulsa, 'secoesAbertura')"
              @remove="(index) => enviarExclusaoSecaoAvulsa(index, 'secoesAbertura')"
              v-model="roteiro.secoesAbertura" />

            <SecaoDocumento v-show="roteiro.atas.isVisivel" :id="roteiro.atas.uuid"
              key="atas" :ancora="roteiro.atas.uuid" titulo="Atas"
              v-model="roteiro.atas.valor"
              :is-apresentando="roteiro.atas.uuid === secaoRoteiroEmApresentacao"
              :em-edicao="estadoSecoesRoteiro.get(roteiro.atas.uuid)?.emEdicao"
              :msg-edicao="estadoSecoesRoteiro.get(roteiro.atas.uuid)?.msgEdicao"
              @keyup="() => enviarAtualizacaoCampo(roteiro.atas.uuid, roteiro.atas.valor)"
              @blur="() => enviarTerminoEdicaoCampo()" />

            <SecaoAvulsa :estado-edicao="estadoSecoesRoteiro" @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="(secaoAvulsa) => enviarAtualizacaoSecaoAvulsa(secaoAvulsa, 'secoesAtas')"
              @remove="(index) => enviarExclusaoSecaoAvulsa(index, 'secoesAtas')"
              @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.atas.uuid})"
              v-model="roteiro.secoesAtas" />

            <SecaoDocumento v-if="roteiro.expediente" v-show="roteiro.expediente.isVisivel"
              :id="roteiro.expediente.uuid" key="expediente"
              :ancora="roteiro.expediente.uuid" :titulo="roteiro.expediente.titulo"
              v-model="roteiro.expediente.valor"
              :is-apresentando="roteiro.expediente.uuid === secaoRoteiroEmApresentacao"
              :em-edicao="estadoSecoesRoteiro.get(roteiro.expediente.uuid)?.emEdicao"
              :msg-edicao="estadoSecoesRoteiro.get(roteiro.expediente.uuid)?.msgEdicao" @keyup="() => roteiro.expediente 
              ? enviarAtualizacaoCampo(roteiro.expediente.uuid, roteiro.expediente.valor) : null" @blur="() => enviarTerminoEdicaoCampo()" />

            <SecaoDocumento v-if="roteiro.linkExpediente" v-show="roteiro.linkExpediente.isVisivel" 
              :id="roteiro.linkExpediente.uuid"
              key="linkExpediente" :ancora="roteiro.linkExpediente.uuid" :titulo="roteiro.linkExpediente.titulo" :row="1"
              :esconder-text-area="true" v-model="roteiro.linkExpediente.valor">
              <template #conteudoSecao>
                <InputLink v-if="roteiro.linkExpediente" label="Link Expediente" v-model="roteiro.linkExpediente.valor"
                  :em-edicao="estadoSecoesRoteiro.get(roteiro.linkExpediente.uuid)?.emEdicao"
                  :msg-edicao="estadoSecoesRoteiro.get(roteiro.linkExpediente.uuid)?.msgEdicao"
                  @blur="() => enviarTerminoEdicaoCampo()" 
                  @keyup="() => roteiro.linkExpediente ? enviarAtualizacaoCampo(roteiro.linkExpediente.uuid, 
                            roteiro.linkExpediente.valor) : null">
                </InputLink>
              </template>
            </SecaoDocumento>


            <SecaoDocumento  v-if="roteiro.brevesComunicacoes" v-show="roteiro.brevesComunicacoes.isVisivel"
              :id="roteiro.brevesComunicacoes.uuid" key="brevesComunicacoes"
              :ancora="roteiro.brevesComunicacoes.uuid" titulo="Breves Comunicações"
              v-model="roteiro.brevesComunicacoes.valor"
              :is-apresentando="roteiro.brevesComunicacoes.uuid === secaoRoteiroEmApresentacao"
              :em-edicao="estadoSecoesRoteiro.get(roteiro.brevesComunicacoes.uuid)?.emEdicao"
              :msg-edicao="estadoSecoesRoteiro.get(roteiro.brevesComunicacoes.uuid)?.msgEdicao" 
              @keyup="() => roteiro.brevesComunicacoes ? enviarAtualizacaoCampo(roteiro.brevesComunicacoes.uuid, roteiro.brevesComunicacoes.valor) : null"
              @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.brevesComunicacoes?.uuid})"
              @blur="() => enviarTerminoEdicaoCampo()" />

            <SecaoAvulsa v-if="false" :estado-edicao="estadoSecoesRoteiro" @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="(secaoAvulsa) => enviarAtualizacaoSecaoAvulsa(secaoAvulsa, 'secoesLinkExpediente')"
              @remove="(index) => enviarExclusaoSecaoAvulsa(index, 'secoesLinkExpediente')"
              v-model="roteiro.secoesLinkExpediente" />

            <!-- <div class="card mt-4 p-2" v-if="roteiroEmEdicao.reuniao && roteiroEmEdicao.inversaoPautas.length > 0">
              <h5 class="card-title">Inversão de pauta</h5>
              <div class="card-body">
                <SecaoDocumento id="secaoInversaoPauta" :row="3" v-model="roteiroEmEdicao.inversaoPautas" />
              </div>
            </div> -->

            <OrdemDia ref="ordemDia" :processando-ordem-dia="processandoOrdemDia"
              @mudanca-secao-avulsa="enviarAtualizacaoSecaoAvulsaOrdemDia"
              @exclusao-secao-avulsa="enviarExclusaoSecaoAvulsaOrdemDia" @mudanca-ordem-dia="enviarAtualizacaoOrdemDia"
              @mudanca-procedimental="enviarAtualizacaoProcedimental" @blur="enviarTerminoEdicaoCampo" />


            <div v-show="roteiro.encerramento.isVisivel" key="encerramento" id="div-secao-encerramento">
              <div class="card mt-4">
                <div class="card-body">
                  <h5 class="card-title">Tipo de Finalização <span class="text-danger">*</span></h5>
                  <div>
                    <BFormRadio v-model="roteiro.tipoCancelamento" name="tipoFinalizacao"
                      @change="() => enviarAtualizacaoCampo('tipoCancelamento', 'tipoCancelamento')" :value="TipoEncerramento.Encerramento">
                      Encerramento
                    </BFormRadio>
                    <BFormRadio v-model="roteiro.tipoCancelamento" name="tipoFinalizacao"
                      @change="() => enviarAtualizacaoCampo('tipoCancelamento', 'tipoCancelamento')" :value="TipoEncerramento.Cancelamento">
                      Cancelamento
                    </BFormRadio>
                  </div>
                </div>
              </div>

              <div class="card mt-4" v-if="roteiro.tipoCancelamento === TipoEncerramento.Cancelamento">
                <div class="card-body">
                  <h5 class="card-title">Motivo</h5>
                  <b-form-select @change="formatarMotivoCancelamento" v-model="motivoCancelamento" :options="[
                    { value: MotivoCancelamento.FaltaQuorum, text: MotivoCancelamento.FaltaQuorum },
                    { value: MotivoCancelamento.AberturaOrdemDia, text: MotivoCancelamento.AberturaOrdemDia },
                    { value: MotivoCancelamento.Outros, text: MotivoCancelamento.Outros }
                  ]" />
                </div>
              </div>

              <SecaoDocumento :id="roteiro.encerramento.uuid" v-if="roteiro.tipoCancelamento
                && (roteiro.tipoCancelamento === TipoEncerramento.Encerramento
                  || (motivoCancelamento))" :titulo="roteiro.tipoCancelamento" :row="3"
                :is-apresentando="roteiro.encerramento.uuid === secaoRoteiroEmApresentacao"
                v-model="roteiro.encerramento.valor"
                :em-edicao="estadoSecoesRoteiro.get(roteiro.encerramento.uuid)?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get(roteiro.encerramento.uuid)?.msgEdicao"
                @blur="() => enviarTerminoEdicaoCampo()" 
                @keyup="() => enviarAtualizacaoCampo(roteiro.encerramento.uuid,
                  roteiro.encerramento.valor)"
                @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.encerramento.uuid})" />
            </div>
            <SecaoAvulsa :estado-edicao="estadoSecoesRoteiro" @blur="() => enviarTerminoEdicaoCampo()"
              @keyup="(codigo) => enviarAtualizacaoSecaoAvulsa(codigo, 'secoesEncerramento')"
              v-model="roteiro.secoesEncerramento" />

          </div>
        </div>
      </div>
      <div class="col-3 mt-2">
        <MenuRoteiro :roteiro-em-edicao="roteiroEmEdicao" :is-apresentando="isApresentando" @salvar="() => salvar(true)"
          @gerar-pdf="() => showModal = true" @atualizar-ordem-dia="atualizarOrdemDia"
          @atualizar-oradores="atualizarOradores" :processando="processandoMenuLateral" />
        <b-modal v-model="showModal" size="xl" title="Visualizar PDF" hide-footer>
          <VisualizadorPDF v-if="showModal" :roteiro-em-edicao="roteiroEmEdicao"
            @download="(arquivo) => { arquivoService.baixarArquivo(arquivo.titulo, arquivo.conteudo) }" />
        </b-modal>
      </div>
    </div>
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

/* .fade-leave-active in <2.1.8 */
  {
  opacity: 0;
}
</style>