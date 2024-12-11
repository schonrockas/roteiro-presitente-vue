<script setup lang="ts">
import AutocompleteAsync, {SelectOption} from '@/components/AutocompleteAsync.vue';
import InputEditavel from '@/components/InputEditavel.vue';
import MenuRoteiro from '@/components/MenuRoteiro.vue';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {useOradorWs} from '@/composables/useOradorWs';
import {useOrdemDiaWs} from '@/composables/useOrdemDiaWs';
import {useProcedimentalWs} from '@/composables/useProcedimentalWs';
import {useRoteiroEdicaoWs} from '@/composables/useRoteiroEdicaoWs';
import {useSecaoAvulsaOrdemDiaWs} from '@/composables/useSecaoAvulsaOrdemDiaWs';
import {useSecaoAvulsaWs} from '@/composables/useSecaoAvulsaWs';
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import Roteiro, {CategoriaOrgao, Reuniao, Sessao, TipoEncerramento} from '@/views/roteiro/domain/roteiro';
import {MotivoCancelamento, TextoCancelamento, TextoPadrao} from '@/core/textoPadraoEnum';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import arquivoService from '@/services/arquivoService';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import WebSocketService from '@/services/websocketService';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useCustomToast} from '@/utils/messageToast';
import OrdemDia from '@/views/ordemDia/OrdemDia.vue';
import {computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import VisualizadorPDF from '../pdf/VisualizadorPDF.vue';
import AlertBanner from '@/components/AlertBanner.vue';

const store = useRoteiroStore();
const {roteiroEmEdicao} = store;
const sessionId = ref('');

export interface RoteiroProps {
  codRoteiroPresidente?: number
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
  return !!route.params.codRoteiroPresidente
});

const obterRoteiroParaEdicao = () => {
  processandoObterRoteiro.value = true;
  axios.get<Roteiro>(`/v1/roteiros/${props.codRoteiroPresidente}`)
      .then(({data}) => {
        Object.assign(roteiroEmEdicao, data);
        reuniaoSelecionada.value = data.reuniaoSelect;
      }).catch((error) => {
        msg.showError(tratarErroPadrao(error));
      }).finally(() => processandoObterRoteiro.value = false);
}

const atualizarReuniao = async () => {
  try {
      const {data} = await axios.get<Reuniao>(`/v1/reunioes/${reuniaoSelecionada.value?.value}`);

      roteiroEmEdicao.abertura.valor = roteiroEmEdicao.abertura.valor
          .replace("{titulo}", data.titulo.toUpperCase())
          .replace("{nomePrincipal}", roteiroEmEdicao.categoriaOrgao.toUpperCase());

      roteiroEmEdicao.atas.valor = roteiroEmEdicao.atas.valor
          .replace("{numReuniao}", data.numero )
          .replace("{tituloReuniao}", data.titulo.toUpperCase())
          .replace("{dataReuniao}", data.dataReuniao);

      roteiroEmEdicao.reuniao = data;
      // axios.get(`/v1/procedimental/reuniao/${data.codigo}`);
      processandoOrdemDia.value = true;
      axios.get<Sessao[]>(`/v1/ordemDia/orgao/180/reuniao/${data.codigo}`)
          .then(({data}) => {
            roteiroEmEdicao.mergeOrdemDia(data);
          }).catch(error => msg.showError(tratarErroPadrao(error)))
          .finally(() => processandoOrdemDia.value = false);

    } catch(error){
      msg.showError(tratarErroPadrao(error));
    }
}


watch(() => roteiroEmEdicao.tipoCancelamento, (novoValor) => {
  if(novoValor === TipoEncerramento.Encerramento && !isEdicao){
    roteiroEmEdicao.encerramento.valor = TextoPadrao.Encerramento;
  }
});

const formatarMotivoCancelamento = () => {
  if(roteiroEmEdicao.motivoCancelamento && !isEdicao.value) {
    roteiroEmEdicao.encerramento.valor = TextoCancelamento[roteiroEmEdicao.motivoCancelamento];
  }
  if(isEdicao.value){
    enviarAtualizacaoMotivoCancelamento();
  }
}

const salvar = (showMessage: boolean) => {
  processandoMenuLateral.value = true;
  axios.put("/v1/roteiros", roteiroEmEdicao)
    .then(({data}) => {
      if(!isEdicao.value){
        router.push(`/${data}`);
      }
      if(showMessage){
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


const {estadoSecoesRoteiro, contador,  emEdicao,
  resetarEstadoSecoesRoteiro,
  setarSessionId
} = useEstadoEdicaoSimultanea();

const {enviarAtualizacaoCampo, enviarAtualizacaoMotivoCancelamento, handleMensagemRoteiro, topicoRoteiroCampo} = useRoteiroEdicaoWs(roteiroEmEdicao, sessionId);

const {enviarAtualizacaoSecaoAvulsa, 
  handleMensagemSecaoAvulsa, topicoSecaoAvulsaExcluir, 
  handleExclusaoSecaoAvulsa, enviarExclusaoSecaoAvulsa, topicoSecaoAvulsa} = useSecaoAvulsaWs(roteiroEmEdicao, sessionId);

const {handleMensagemOrdemDia, enviarAtualizacaoOrdemDia, 
        topicoOrdemDia} = useOrdemDiaWs(roteiroEmEdicao, sessionId);

const {enviarAtualizacaoSecaoAvulsaOrdemDia,  handleMensagemOrdemDiaSecaoAvulsa,
  topicoSecaoAvulsaOrdemDia, topicoExclusaoSecaoAvulsaOrdemDia, handleExcluirSecaoOrdemDia,
  enviarExclusaoSecaoAvulsaOrdemDia} = useSecaoAvulsaOrdemDiaWs(roteiroEmEdicao, sessionId);

const {enviarAtualizacaoProcedimental, 
  handleMensagemProcedimental, topicoProcedimental} = useProcedimentalWs(roteiroEmEdicao, sessionId);

const {isApresentando, secaoRoteiroEmApresentacao,
  handleMensagemApresentacao, topicoApresentacao, $resetCamposApresentacao, enviarMensagemAvancarSlide
} = useHandleApresentacao(roteiroEmEdicao);

const {handleMessagemOrador, topicoOrador} = useOradorWs(roteiroEmEdicao, sessionId);

const {topicoVisibilidade, handleMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);


watch(contador, (novoValor) => {
    if(emEdicao.value && novoValor >= 5){
      contador.value = 0;
      emEdicao.value = false;
      resetarEstadoSecoesRoteiro();
    }
});


//----- FIM lógica websocket. ------
const enviarTerminoEdicaoCampo = () => {
  if(isEdicao.value){
    salvar(false);
  }
};

const showModal = ref<boolean>(false);

const atualizarOrdemDia = async () => {
  processandoMenuLateral.value = true;
  processandoOrdemDia.value = true;
  try{
    const {data} = await axios.get(`/v1/roteiros/${roteiroEmEdicao.codRoteiroPresidente}/ordemDia`);
    roteiroEmEdicao.mergeOrdemDia(data);
  } catch (error){
    msg.showError(tratarErroPadrao(error));
  } finally {
    processandoMenuLateral.value = false;
    processandoOrdemDia.value = false;
  }
}
const ordemDiaComponent = useTemplateRef('ordemDia');

const atualizarOradores = async () => {
  if(ordemDiaComponent.value){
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
onMounted( async () => {
  if(isEdicao.value){
    obterRoteiroParaEdicao();
    const codRoteiro = props.codRoteiroPresidente;
    roteiroEmEdicao.codRoteiroPresidente = codRoteiro;
    if(codRoteiro){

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
          if(emEdicao.value){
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
  if(intervalId){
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





</script>

<template>
  <AlertBanner :show="isServiceDown" />
  <div>
    <div v-if="processandoObterRoteiro" class="d-flex justify-content-center mt-4" >
      <BSpinner variant="success" />
    </div>
    <div v-else class="row">
      <div class="col-9 mt-4 overflow-y-auto menu-items">
        <InputEditavel class="mb-4" v-model="roteiroEmEdicao.apelido.valor" 
            @keyup="() => enviarAtualizacaoCampo(roteiroEmEdicao.apelido.uuid, 
                              roteiroEmEdicao.apelido.valor)"/>
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">Orgão <span class="text-danger">*</span></h5>
            <div>
              <BFormRadio v-model="roteiroEmEdicao.categoriaOrgao" name="tipoOrgao" :value="CategoriaOrgao.Plenario">Plenário</BFormRadio>
              <BFormRadio v-model="roteiroEmEdicao.categoriaOrgao" name="tipoOrgao" :value="CategoriaOrgao.Comissao">Comissão</BFormRadio>
            </div>
          </div>
        </div>

        <div v-if="roteiroEmEdicao.categoriaOrgao">
          <div class="card mt-4 p-2">
            <h5 class="card-title">Sessão/Reunião</h5>
            <div class="card-body">
              <AutocompleteAsync id="plenario-reuniao"
                                 @selecionado="atualizarReuniao" 
                                 api-url="/v1/reunioes/180/selectOptions" 
                                 v-model="reuniaoSelecionada" />
            </div>
          </div>

        <div class="card mt-4 p-2">
          <h5 class="card-title">Seções do Documento</h5>

          <SecaoDocumento
              v-show="roteiroEmEdicao.abertura.isVisivel"
              key="abertura"
              :id="roteiroEmEdicao.abertura.uuid"
              :ancora="roteiroEmEdicao.abertura.uuid"
              titulo="Abertura"
              :is-apresentando="roteiroEmEdicao.abertura.uuid === secaoRoteiroEmApresentacao"
              :em-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.abertura.uuid)?.emEdicao"
              :msg-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.abertura.uuid)?.msgEdicao"
              v-model="roteiroEmEdicao.abertura.valor"
              @keyup="() => enviarAtualizacaoCampo(roteiroEmEdicao.abertura.uuid, roteiroEmEdicao.abertura.valor)"
              @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiroEmEdicao.abertura.uuid})"
              @blur="() => enviarTerminoEdicaoCampo()"
          />

          <SecaoAvulsa
                  :estado-edicao="estadoSecoesRoteiro"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="(secaoAvulsa) => enviarAtualizacaoSecaoAvulsa(secaoAvulsa, 'secoesAbertura')" 
                  @remove="(index) => enviarExclusaoSecaoAvulsa(index, 'secoesAbertura')"
                  v-model="roteiroEmEdicao.secoesAbertura" />
                
          <SecaoDocumento
                v-show="roteiroEmEdicao.atas.isVisivel"
                :id="roteiroEmEdicao.atas.uuid"
                key="atas"
                :ancora="roteiroEmEdicao.atas.uuid"
                titulo="Atas"
                v-model="roteiroEmEdicao.atas.valor"
                :is-apresentando="roteiroEmEdicao.atas.uuid === secaoRoteiroEmApresentacao"
                :em-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.atas.uuid)?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.atas.uuid)?.msgEdicao"
                  @keyup="() => enviarAtualizacaoCampo(roteiroEmEdicao.atas.uuid, roteiroEmEdicao.atas.valor)"
                @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiroEmEdicao.atas.uuid})"
                @blur="() => enviarTerminoEdicaoCampo()"/>
          
          <SecaoAvulsa
                  :estado-edicao="estadoSecoesRoteiro"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="(secaoAvulsa) => enviarAtualizacaoSecaoAvulsa(secaoAvulsa, 'secoesAtas')" 
                  @remove="(index) => enviarExclusaoSecaoAvulsa(index, 'secoesAtas')"
                  v-model="roteiroEmEdicao.secoesAtas" />

<!--                   TODO: Montar quando for roteiro de comissão-->
<!--          <SecaoDocumento-->
<!--              v-if="false"-->
<!--              id="expediente"-->
<!--              v-show="store.recuperarVisibilidade('expediente')"-->
<!--              key="expediente" -->
<!--              ancora="div-secao-expediente"-->
<!--              titulo="Expediente"-->
<!--              :row="3"-->
<!--              v-model="roteiroEmEdicao.expediente"-->
<!--              :is-apresentando="campoEmApresentacao === 'expediente'"-->
<!--              :em-edicao="estadoSecoesRoteiro.get('expediente')?.emEdicao"-->
<!--              :msg-edicao="estadoSecoesRoteiro.get('expediente')?.msgEdicao"-->
<!--              @keyup="() => enviarAtualizacaoCampo('expediente')"-->
<!--              @blur="() => enviarTerminoEdicaoCampo()"/>-->

        <SecaoDocumento
                v-show="roteiroEmEdicao.brevesComunicacoes.isVisivel"
                :id="roteiroEmEdicao.brevesComunicacoes.uuid"
                key="brevesComunicacoes"
                :ancora="roteiroEmEdicao.brevesComunicacoes.uuid"
                titulo="Breves Comunicações"
                v-model="roteiroEmEdicao.brevesComunicacoes.valor"
                :is-apresentando="roteiroEmEdicao.brevesComunicacoes.uuid === secaoRoteiroEmApresentacao"
                :em-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.brevesComunicacoes.uuid)?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.brevesComunicacoes.uuid)?.msgEdicao"
                @keyup="() => enviarAtualizacaoCampo(roteiroEmEdicao.brevesComunicacoes.uuid, roteiroEmEdicao.brevesComunicacoes.valor)"
                @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiroEmEdicao.brevesComunicacoes.uuid})"
                @blur="() => enviarTerminoEdicaoCampo()"/>

          
<!--          <SecaoDocumento-->
<!--                v-if="false"-->
<!--                v-show="store.recuperarVisibilidade('linkExpediente')"-->
<!--                key="linkExpediente"-->
<!--                ancora="div-secao-linkExpediente"-->
<!--                id="linkExpediente"-->
<!--                titulo="Link Expediente"-->
<!--                :row="1"-->
<!--                :esconder-text-area="true"-->
<!--                v-model="roteiroEmEdicao.linkExpediente">-->
<!--                <template #conteudoSecao>-->
<!--                  <InputLink label="Link Expediente"-->
<!--                  v-model="roteiroEmEdicao.linkExpediente"-->
<!--                  :em-edicao="estadoSecoesRoteiro.get('linkExpediente')?.emEdicao"-->
<!--                  :msg-edicao="estadoSecoesRoteiro.get('linkExpediente')?.msgEdicao"-->
<!--                  @blur="() => enviarTerminoEdicaoCampo()"-->
<!--                  @keyup="() => enviarAtualizacaoCampo('linkExpediente')"-->
<!--                  ></InputLink>-->
<!--                </template>-->
<!--          </SecaoDocumento>-->


          <SecaoAvulsa
                  v-if="false"
                  :estado-edicao="estadoSecoesRoteiro"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="(secaoAvulsa) => enviarAtualizacaoSecaoAvulsa(secaoAvulsa, 'secoesLinkExpediente')" 
                  @remove="(index) => enviarExclusaoSecaoAvulsa(index, 'secoesLinkExpediente')"
                  v-model="roteiroEmEdicao.secoesLinkExpediente" />

            <div class="card mt-4 p-2" v-if="roteiroEmEdicao.reuniao && roteiroEmEdicao.inversaoPautas.length > 0">
              <h5 class="card-title">Inversão de pauta</h5>
              <div class="card-body">
                <SecaoDocumento id="secaoInversaoPauta" :row="3" v-model="roteiroEmEdicao.inversaoPautas" />
              </div>
            </div>

          <OrdemDia
            ref="ordemDia"
            :processando-ordem-dia="processandoOrdemDia"
            @mudanca-secao-avulsa="enviarAtualizacaoSecaoAvulsaOrdemDia"
            @exclusao-secao-avulsa="enviarExclusaoSecaoAvulsaOrdemDia"
            @mudanca-ordem-dia="enviarAtualizacaoOrdemDia"
            @mudanca-procedimental="enviarAtualizacaoProcedimental"
            @blur="enviarTerminoEdicaoCampo" />       
              
             
          <div v-show="roteiroEmEdicao.encerramento.isVisivel"
              key="encerramento" id="div-secao-encerramento">
            <div class="card mt-4">              
              <div class="card-body">                
                <h5 class="card-title">Tipo de Finalização <span class="text-danger">*</span></h5>               
                <div>
                  <BFormRadio v-model="roteiroEmEdicao.tipoCancelamento"
                              name="tipoFinalizacao" @change="() => enviarAtualizacaoCampo('tipoCancelamento')"
                              :value="TipoEncerramento.Encerramento">Encerramento</BFormRadio>
                  <BFormRadio v-model="roteiroEmEdicao.tipoCancelamento"
                              name="tipoFinalizacao" @change="() => enviarAtualizacaoCampo('tipoCancelamento')"
                              :value="TipoEncerramento.Cancelamento">Cancelamento</BFormRadio>
                  </div>                
              </div>
            </div>

            <div class="card mt-4" v-if="roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Cancelamento">
              <div class="card-body">
                <h5 class="card-title">Motivo</h5>
                <b-form-select
                  @change="formatarMotivoCancelamento"
                  v-model="roteiroEmEdicao.motivoCancelamento"
                  :options="[
                    { value: MotivoCancelamento.FaltaQuorum, text: MotivoCancelamento.FaltaQuorum },
                    { value: MotivoCancelamento.AberturaOrdemDia, text: MotivoCancelamento.AberturaOrdemDia },
                    { value: MotivoCancelamento.Outros, text: MotivoCancelamento.Outros }
                  ]"
                />
              </div>
            </div>

            <SecaoDocumento
                :id="roteiroEmEdicao.encerramento.uuid"
                v-if="roteiroEmEdicao.tipoCancelamento
                && (roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Encerramento
                          || (roteiroEmEdicao.motivoCancelamento))"
                :titulo="roteiroEmEdicao.tipoCancelamento"
                :row="3"
                :is-apresentando="roteiroEmEdicao.encerramento.uuid === secaoRoteiroEmApresentacao"
                v-model="roteiroEmEdicao.encerramento.valor"
                :em-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.encerramento.uuid)?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get(roteiroEmEdicao.encerramento.uuid)?.msgEdicao"
                @blur="() => enviarTerminoEdicaoCampo()"
                @apresentar-secao="() => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiroEmEdicao.encerramento.uuid})"
                @keyup="() => enviarAtualizacaoCampo(roteiroEmEdicao.encerramento.uuid, 
                            roteiroEmEdicao.encerramento.valor)"/>
          </div>
          <SecaoAvulsa
                  :estado-edicao="estadoSecoesRoteiro"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="(codigo) => enviarAtualizacaoSecaoAvulsa(codigo, 'secoesEncerramento')" 
                  v-model="roteiroEmEdicao.secoesEncerramento" />
      
        </div>
      </div>
      </div>
      <div class="col-3">
        <MenuRoteiro :roteiro-em-edicao="roteiroEmEdicao"
                     :is-apresentando="isApresentando"
                     @salvar="() => salvar(true)"
                     @gerar-pdf="() => showModal = true" 
                     @atualizar-ordem-dia="atualizarOrdemDia"
                     @atualizar-oradores="atualizarOradores"
                     :processando="processandoMenuLateral" />
        <b-modal v-model="showModal" size="xl" title="Visualizar PDF" hide-footer>
            <VisualizadorPDF v-if="showModal" 
              :roteiro-em-edicao="roteiroEmEdicao" 
              @download="(arquivo) => {arquivoService.baixarArquivo(arquivo.titulo, arquivo.conteudo)}"/>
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

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active in <2.1.8 */ {
  opacity: 0;
}
</style>