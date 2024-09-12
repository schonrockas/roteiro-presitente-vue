<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch} from "vue";
import MenuRoteiro from "@/components/MenuRoteiro.vue";
import AutocompleteAsync, {SelectOption} from "@/components/AutocompleteAsync.vue";
import Roteiro, {CategoriaOrgao, Reuniao, Sessao, TipoEncerramento} from "@/models/roteiro";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import axios from "@/plugins/axios";
import {MotivoCancelamento, TextoCancelamento, TextoPadrao} from "@/models/textoPadraoEnum";
import OrdemDia from "@/views/ordemDia/OrdemDia.vue";
import { useCustomToast } from "@/utils/messageToast";
import InputLink from "@/components/InputLink.vue";
import { useRoute, useRouter } from "vue-router";
import WebSocketService from "@/services/websocketService";
import VisualizadorPDF from "../pdf/VisualizadorPDF.vue";
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import InputEditavel from "@/components/InputEditavel.vue";
import { useEstadoEdicaoSimultanea } from "@/composables/useEstadoEdicaoSimultanea";
import SecaoAvulsa from "@/components/SecaoAvulsa.vue";
import arquivoService from '@/services/arquivoService';
import { TipoProcedimental } from '../../models/roteiro';


const store = useRoteiroStore();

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
        Object.assign(store.roteiroEmEdicao, data);
        reuniaoSelecionada.value = data.reuniaoSelect;
      }).catch((error) => {
        msg.showError("Erro interno ao tentar obter o roteiro");
      }).finally(() => processandoObterRoteiro.value = false);
}

const atualizarReuniao = async () => {
  try {
      const {data} = await axios.get<Reuniao>(`/v1/reunioes/${reuniaoSelecionada.value?.value}`);

      store.roteiroEmEdicao.abertura = store.roteiroEmEdicao.abertura
          .replace("{titulo}", data.titulo.toUpperCase())
          .replace("{nomePrincipal}", store.roteiroEmEdicao.categoriaOrgao.toUpperCase());

      store.roteiroEmEdicao.atas = store.roteiroEmEdicao.atas
          .replace("{numReuniao}", data.numero )
          .replace("{tituloReuniao}", data.titulo.toUpperCase())
          .replace("{dataReuniao}", data.dataReuniao);

      store.roteiroEmEdicao.reuniao = data;
      // axios.get(`/v1/procedimental/reuniao/${data.codigo}`);
      processandoOrdemDia.value = true;
      axios.get<Sessao[]>(`/v1/ordemDia/orgao/180/reuniao/${data.codigo}`)
          .then(({data}) => {
            store.roteiroEmEdicao.mergeOrdemDia(data);
          }).finally(() => processandoOrdemDia.value = false);

    } catch(error){
      msg.showError(`Erro interno ao tentar recuperar dados da reunião`);
    }
}


watch(() => store.roteiroEmEdicao.tipoCancelamento, (novoValor) => {
  if(novoValor === TipoEncerramento.Encerramento && !isEdicao){
    store.roteiroEmEdicao.encerramento = TextoPadrao.Encerramento;
  }
});

const formatarMotivoCancelamento = () => {
  if(store.roteiroEmEdicao.motivoCancelamento && !isEdicao.value) {
    store.roteiroEmEdicao.encerramento = TextoCancelamento[store.roteiroEmEdicao.motivoCancelamento];
  }
  if(isEdicao.value){
    WebSocketService.sendMessage(topicoRoteiroCampo.value,
      {motivoCancelamento: store.roteiroEmEdicao.motivoCancelamento});
  }
}

const salvar = (showMessage: boolean) => {
  processandoMenuLateral.value = true;
  axios.put("/v1/roteiros", store.roteiroEmEdicao)
    .then(({data}) => {
      if(!isEdicao.value){
        router.push(`/${data}`);
      }
      if(showMessage){
        msg.showSuccess("Roteiro salvo com sucesso");
      }
    })
    .catch((error) => {
      msg.showError(`Erro interno ao tentar salvar roteiro: ${store.roteiroEmEdicao.apelido}`);
    }).finally(() => {
      processandoMenuLateral.value = false;
    });
}

// Comunicação web socket
const sessionId = ref<string|null>(null);


const topicoRoteiroCampo = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/atualizar`
);

const topicoOrdemDia = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/ordemDia/atualizar`
);

const topicoSecaoAvulsaOrdemDia = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/ordemDia/secaoAvulsa/atualizar`
);

const topicoSecaoAvulsa = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/secaoAvulsa/atualizar`
);

const topicoProcedimental = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/procedimentais/atualizar`
)

const {estadoSecoesRoteiro,
  resetarEstadoSecoesRoteiro ,
  resetarEstadoSecoesOrdemDia,
  resetarEstadoSecoesProcedimentais,
  adicionarMensagemEdicaoRoteiro,
  adicionarMensagemEdicaoOrdemDia,
  adicionarMensagemEdicaoProcedimentais } = useEstadoEdicaoSimultanea();


const contador = ref(0);
const emEdicao = ref(false);

watch(contador, (novoValor) => {
  if(emEdicao.value && novoValor >= 5){
    contador.value = 0;
    emEdicao.value = false;
    resetarEstadoSecoesRoteiro();
    resetarEstadoSecoesOrdemDia();
    resetarEstadoSecoesProcedimentais();
  }
});

const enviarAtualizacaoCampo = (campo: string) => {
  if(isEdicao.value){
      WebSocketService.sendMessage(topicoRoteiroCampo.value,
            {[campo]: store.roteiroEmEdicao[campo]});
    }
};

const handleMensagemRoteiro = (message) => {
  if(message.sessionId !== sessionId.value){
    let keys = Object.keys(message.campoValor);
    contador.value = 0;
    emEdicao.value = true;
    for(let k of keys){
      store.roteiroEmEdicao[k] = message.campoValor[k];
      adicionarMensagemEdicaoRoteiro(k, message.sessionId);
    }
  }
};

const enviarAtualizacaoSecaoAvulsa = (codigoSecao: string) => {
  if(isEdicao.value){
    WebSocketService.sendMessage(topicoSecaoAvulsa.value, {codigoSecao, 
      titulo: store.roteiroEmEdicao.secaoAvulsa[codigoSecao].titulo, 
      valor: store.roteiroEmEdicao.secaoAvulsa[codigoSecao].valor})
  }
}

const handleMensagemSecaoAvulsa = (message) => {
  if(message.sessionId !== sessionId.value){
    contador.value = 0;
    emEdicao.value = true;
    store.roteiroEmEdicao.secaoAvulsa[message.codigoSecao].titulo = message.titulo;
    store.roteiroEmEdicao.secaoAvulsa[message.codigoSecao].valor = message.valor;
    adicionarMensagemEdicaoRoteiro(message.codigoSecao, message.sessionId);
  }
}

const enviarAtualizacaoOrdemDia = (msgOrdemDia) => {
  if(isEdicao.value){
      WebSocketService.sendMessage(topicoOrdemDia.value, msgOrdemDia);
  }
};

const handleMensagemOrdemDia = (message) => {
  if(message.sessionId !== sessionId.value){
    contador.value = 0;
    emEdicao.value = true;
    let key = Object.keys(message.campoValor);
    for(let k of key){
      store.roteiroEmEdicao.ordemDia[message.indexSessao].subsessao
                                    [message.indexSubsessao].proposicoes
                                    [message.indexProposicao].roteiro
                                    [k] = message.campoValor[k];
      adicionarMensagemEdicaoOrdemDia(k, message);
    }
  }
}

const enviarAtualizacaoSecaoAvulsaOrdemDia = (msgSecaoAvulsaOrdemDia) => {
  if(isEdicao.value){
    WebSocketService.sendMessage(topicoSecaoAvulsaOrdemDia.value, msgSecaoAvulsaOrdemDia);
  }
}

const handleMensagemOrdemDiaSecaoAvulsa = (message) => {
  if(message.sessionId !== sessionId.value){
    contador.value = 0;
    emEdicao.value = true;
    const proposicao = store.roteiroEmEdicao.ordemDia[message.indexSessao].subsessao
                                  [message.indexSubsessao].proposicoes
                                  [message.indexProposicao];
    if(proposicao.secaoAvulsa){
      proposicao.secaoAvulsa[message.codigoSecao].titulo = message.titulo;
      proposicao.secaoAvulsa[message.codigoSecao].valor = message.valor;
      adicionarMensagemEdicaoOrdemDia(message.codigoSecao, message);
    }
  }
}

const enviarAtualizacaoProcedimental = (message) => {
  if(isEdicao.value){
    WebSocketService.sendMessage(topicoProcedimental.value, message);
  }
}

const handleMensagemProcedimental = (message) => {
  if(message.sessionId !== sessionId.value){
    contador.value = 0;
    emEdicao.value = true;
    const proposicao = store.roteiroEmEdicao.ordemDia[message.indexSessao].subsessao
                                  [message.indexSubsessao].proposicoes
                                  [message.indexProposicao];
    if(proposicao.procedimentais){
      const procedimental = proposicao.procedimentais[message.tipoProcedimental][message.indexProcedimental];
      let key = Object.keys(message.campoValor);
      for(let k of key){
        procedimental.roteiro[k] = message.campoValor[k];
        adicionarMensagemEdicaoProcedimentais(message.sessionId, 
          procedimental.codArquivoAutenticado, k);
      }
    }
  }
}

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
    const {data} = await axios.get(`/v1/roteiros/${store.roteiroEmEdicao.codRoteiroPresidente}/ordemDia`);
    store.roteiroEmEdicao.mergeOrdemDia(data);
  } catch {
    msg.showError("Erro ao atualizar ordem do dia");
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

//Mounted | Unmounted
onMounted(() => {
  if(isEdicao.value){
    obterRoteiroParaEdicao();
    const codRoteiro = props.codRoteiroPresidente;
    store.roteiroEmEdicao.codRoteiroPresidente = codRoteiro;
    if(codRoteiro){

      sessionId.value = WebSocketService
        .connect(codRoteiro, 
                  handleMensagemRoteiro,     handleMensagemOrdemDia, 
                  handleMensagemSecaoAvulsa, handleMensagemOrdemDiaSecaoAvulsa, 
                  handleMensagemProcedimental);

      setInterval(() => {
        if(emEdicao.value){
          contador.value += 1;
        }
      }, 1000);
    }
  }
});

onBeforeUnmount(() => {
  store.$reset();
  WebSocketService.disconnect();
});

</script>

<template>
  <div>
    <div v-if="processandoObterRoteiro" class="d-flex justify-content-center mt-4" >
      <BSpinner variant="success" />
    </div>
    <div v-else class="row">
      <div class="col-9 mt-4 overflow-y-auto menu-items">
        <InputEditavel class="mb-4" v-model="store.roteiroEmEdicao.apelido" @keyup="() => enviarAtualizacaoCampo('apelido')"/>
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">Orgão <span class="text-danger">*</span></h5>
            <div>
              <BFormRadio v-model="store.roteiroEmEdicao.categoriaOrgao" name="tipoOrgao" :value="CategoriaOrgao.Plenario">Plenário</BFormRadio>
              <BFormRadio v-model="store.roteiroEmEdicao.categoriaOrgao" name="tipoOrgao" :value="CategoriaOrgao.Comissao">Comissão</BFormRadio>
            </div>
          </div>
        </div>

        <div v-if="store.roteiroEmEdicao.categoriaOrgao">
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
          <transition-group name="fade" tag="div">
            <div v-show="store.recuperarVisibilidade('abertura')"
                  key="abertura" id="div-sessao-abertura">
              <SecaoDocumento
                  id="abertura"
                  titulo="Abertura"
                  :em-edicao="estadoSecoesRoteiro.get('abertura')?.emEdicao"
                  :msg-edicao="estadoSecoesRoteiro.get('abertura')?.msgEdicao"
                  v-model="store.roteiroEmEdicao.abertura"
                  @keyup="() => enviarAtualizacaoCampo('abertura')"
                  @blur="() => enviarTerminoEdicaoCampo()"
              />
            </div>
          </transition-group>
          <div v-show="store.recuperarVisibilidade('atas')"
          key="atas" id="div-sessao-atas">
              <SecaoDocumento
                    id="atas"
                    titulo="Atas"
                    :em-edicao="estadoSecoesRoteiro.get('atas')?.emEdicao"
                    :msg-edicao="estadoSecoesRoteiro.get('atas')?.msgEdicao"
                    v-model="store.roteiroEmEdicao.atas"
                    @keyup="() => enviarAtualizacaoCampo('atas')"
                    @blur="() => enviarTerminoEdicaoCampo()"/>
        </div>
        <div v-show="store.recuperarVisibilidade('expediente')"
            key="expediente" id="div-sessao-expediente">
            <SecaoDocumento
                id="secaoExpediente"
                titulo="Expediente"
                :row="3"
                v-model="store.roteiroEmEdicao.linkDoc"
                :em-edicao="estadoSecoesRoteiro.get('linkDoc')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('linkDoc')?.msgEdicao"
                @keyup="() => enviarAtualizacaoCampo('linkDoc')"
                @blur="() => enviarTerminoEdicaoCampo()"/>
         </div>
         <div v-show="store.recuperarVisibilidade('linkExpediente')"
            key="linkExpediente" id="div-sessao-linkExpediente">
            <SecaoDocumento
                id="secaoLinkExpediente"
                titulo="Link Expediente"
                :row="1"
                :esconder-text-area="true"
                v-model="store.roteiroEmEdicao.linkExpediente">
                <template #conteudoSecao>
                  <InputLink label="Link Expediente"
                  v-model="store.roteiroEmEdicao.linkExpediente"
                  :em-edicao="estadoSecoesRoteiro.get('linkExpediente')?.emEdicao"
                  :msg-edicao="estadoSecoesRoteiro.get('linkExpediente')?.msgEdicao"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="() => enviarAtualizacaoCampo('linkExpediente')"
                  ></InputLink>
                </template>
            </SecaoDocumento>
          </div>

            <div class="card mt-4 p-2" v-if="store.roteiroEmEdicao.reuniao && store.roteiroEmEdicao.inversaoPautas.length > 0">
              <h5 class="card-title">Inversão de pauta</h5>
              <div class="card-body">
                <SecaoDocumento id="secaoInversaoPauta" :row="3" v-model="store.roteiroEmEdicao.inversaoPautas" />
              </div>
            </div>

            <OrdemDia
              ref="ordemDia"
              :processando-ordem-dia="processandoOrdemDia"
              @mudanca-secao-avulsa="enviarAtualizacaoSecaoAvulsaOrdemDia"
              @mudanca-ordem-dia="enviarAtualizacaoOrdemDia"
              @mudanca-procedimental="enviarAtualizacaoProcedimental"
              @blur="enviarTerminoEdicaoCampo" />              
      
            <SecaoAvulsa
                  :estado-edicao="estadoSecoesRoteiro"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="(codigo) => enviarAtualizacaoSecaoAvulsa(codigo)" 
                  v-model="store.roteiroEmEdicao.secaoAvulsa" />
                 
          <div v-show="store.recuperarVisibilidade('finalizacao')"
              key="finalizacao" id="div-sessao-finalizacao">
            <div class="card mt-4">
              <div class="card-body">
                
                <h5 class="card-title">Tipo de Finalização <span class="text-danger">*</span></h5>
                <div>
                  <BFormRadio v-model="store.roteiroEmEdicao.tipoCancelamento"
                              name="tipoFinalizacao" @change="() => enviarAtualizacaoCampo('tipoCancelamento')"
                              :value="TipoEncerramento.Encerramento">Encerramento</BFormRadio>
                  <BFormRadio v-model="store.roteiroEmEdicao.tipoCancelamento"
                              name="tipoFinalizacao" @change="() => enviarAtualizacaoCampo('tipoCancelamento')"
                              :value="TipoEncerramento.Cancelamento">Cancelamento</BFormRadio>
                  </div>                
              </div>
            </div>

            <div class="card mt-4" v-if="store.roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Cancelamento">
              <div class="card-body">
                <h5 class="card-title">Motivo</h5>
                <b-form-select
                  @change="formatarMotivoCancelamento"
                  v-model="store.roteiroEmEdicao.motivoCancelamento"
                  :options="[
                    { value: MotivoCancelamento.FaltaQuorum, text: MotivoCancelamento.FaltaQuorum },
                    { value: MotivoCancelamento.AberturaOrdemDia, text: MotivoCancelamento.AberturaOrdemDia },
                    { value: MotivoCancelamento.Outros, text: MotivoCancelamento.Outros }
                  ]"
                />
              </div>
            </div>

            <SecaoDocumento
                id="secaoEncerramento"
                v-if="store.roteiroEmEdicao.tipoCancelamento
                && (store.roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Encerramento
                          || (store.roteiroEmEdicao.motivoCancelamento))"
                :titulo="store.roteiroEmEdicao.tipoCancelamento"
                :row="3"
                v-model="store.roteiroEmEdicao.encerramento"
                :em-edicao="estadoSecoesRoteiro.get('encerramento')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('encerramento')?.msgEdicao"
                @blur="() => enviarTerminoEdicaoCampo()"
                @keyup="() => enviarAtualizacaoCampo('encerramento')"/>
          </div>
        </div>
      </div>
      </div>
      <div class="col-3">
        <MenuRoteiro :roteiro-em-edicao="store.roteiroEmEdicao"
                     @salvar="() => salvar(true)"
                     @gerar-pdf="() => showModal = true" 
                     @atualizar-ordem-dia="atualizarOrdemDia"
                     @atualizar-oradores="atualizarOradores"
                     :processando="processandoMenuLateral" />
        <b-modal v-model="showModal" size="xl" title="Visualizar PDF" hide-footer>
            <VisualizadorPDF v-if="showModal" 
              :roteiro-em-edicao="store.roteiroEmEdicao" 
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