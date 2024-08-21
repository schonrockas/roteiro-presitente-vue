<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from "vue";
import MenuRoteiro from "@/components/MenuRoteiro.vue";
import AutocompleteAsync, {SelectOption} from "@/components/AutocompleteAsync.vue";
import Roteiro, {CategoriaOrgao, Reuniao, Sessao, TipoEncerramento} from "@/models/roteiro";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import axios from "@/plugins/axios";
import {MotivoCancelamento, TextoCancelamento, TextoPadrao} from "@/models/textoPadraoEnum";
import OrdemDia, { dadosEdicao } from "@/views/ordemDia/OrdemDia.vue";
import { useCustomToast } from "@/utils/messageToast";
import InputLink from "@/components/InputLink.vue";
import { useRoute, useRouter } from "vue-router";
import WebSocketService from "@/services/websocketService";
import IndexingUtils from "@/utils/indexing";
import VisualizadorPDF from "../pdf/VisualizadorPDF.vue";
import { useRoteiroStore } from '@/stores/useRoteiroStore';

const exibirAbertura = computed(() => roteiroStore.exibirAbertura);

const roteiroStore = useRoteiroStore();

export interface RoteiroProps {
  codRoteiroPresidente?: number
}


const props = defineProps<RoteiroProps>();
const roteiroEmEdicao = ref<Roteiro>(new Roteiro());
const reuniaoSelecionada = ref<SelectOption>();


roteiroEmEdicao.value.config.push({ header: 'Abertura', property: 'abertura', hidden: false });
roteiroEmEdicao.value.config = roteiroEmEdicao.value.config.map(conf => {
  if(conf.property === 'abertura'){
    return {...conf, hidden: true};
  }
  return conf;
});
const aberturaConfig = roteiroEmEdicao.value.config.find(conf => conf.property === 'abertura');

const msg = useCustomToast();
const route = useRoute();
const router = useRouter();

// Cadastro | Edição
const processandoMenuLateral = ref(false);
const processandoObterRoteiro = ref(false);
const processandoOrdemDia = ref(false);

const obterRoteiroParaEdicao = () => {
  processandoObterRoteiro.value = true;
  axios.get<Roteiro>(`/v1/roteiros/${props.codRoteiroPresidente}`)
      .then(({data}) => {
        Object.assign(roteiroEmEdicao.value, data);
        reuniaoSelecionada.value = data.reuniaoSelect;
      }).catch((error) => {
        msg.showError("Erro interno ao tentar obter o roteiro");
      }).finally(() => processandoObterRoteiro.value = false);
}

//TODO o que deve acontecer se mudar a reunião na edição de um roteiro que já tenha reunião?
watch(reuniaoSelecionada, ( async (novaReuniao) => {
  if(novaReuniao && !roteiroEmEdicao.value.reuniao){
    try {
      const {data} = await axios.get<Reuniao>(`/v1/reunioes/${novaReuniao.value}`);

      roteiroEmEdicao.value.abertura = roteiroEmEdicao.value.abertura
          .replace("{titulo}", data.titulo.toUpperCase())
          .replace("{nomePrincipal}", roteiroEmEdicao.value.categoriaOrgao.toUpperCase());

      roteiroEmEdicao.value.atas = roteiroEmEdicao.value.atas
          .replace("{numReuniao}", data.numero )
          .replace("{tituloReuniao}", data.titulo.toUpperCase())
          .replace("{dataReuniao}", data.dataReuniao);

      roteiroEmEdicao.value.reuniao = data;
      axios.get(`/v1/procedimental/reuniao/${data.codigo}`);
      processandoOrdemDia.value = true;
      axios.get<Sessao[]>(`/v1/ordemDia/orgao/180/reuniao/${data.codigo}`)
          .then(({data}) => {
            roteiroEmEdicao.value.ordemDia = data;
          }).finally(() => processandoOrdemDia.value = false);

    } catch(error){
      msg.showError(`Erro interno ao tentar recuperar dados da reunião`);
    }
  }
}));

watch(() => roteiroEmEdicao.value.tipoCancelamento, (novoValor) => {
  if(novoValor === TipoEncerramento.Encerramento && !isEdicao){
    roteiroEmEdicao.value.encerramento = TextoPadrao.Encerramento;
  }
});

const formatarMotivoCancelamento = () => {
  if(roteiroEmEdicao.value.motivoCancelamento && !isEdicao.value) {
    roteiroEmEdicao.value.encerramento = TextoCancelamento[roteiroEmEdicao.value.motivoCancelamento];
  }
  if(isEdicao.value){
    WebSocketService.sendMessage(topicoRoteiroCampo.value,
      {motivoCancelamento: roteiroEmEdicao.value.motivoCancelamento});
  }
}

const salvar = () => {
  processandoMenuLateral.value = true;
  axios.put("/v1/roteiros", roteiroEmEdicao.value)
    .then(({data}) => {
      if(!isEdicao.value){
        router.push(`/${data}`);
      }
    })
    .catch((error) => {
      msg.showError(`Erro interno ao tentar salvar roteiro: ${roteiroEmEdicao.value.apelido}`);
    }).finally(() => {
      processandoMenuLateral.value = false;
    });
}

// Comunicação web socket
const sessionId = ref<string|null>(null);

const isEdicao = computed(() => {
  return route.params.codRoteiroPresidente?.length > 0;
});

const topicoRoteiroCampo = computed(
  () => `roteiroPresidente/${roteiroEmEdicao.value.codRoteiroPresidente}/atualizar`
);

const topicoOrdemDia = computed(
  () => `roteiroPresidente/${roteiroEmEdicao.value.codRoteiroPresidente}/ordemDia/atualizar`
);


const contador = ref(0);
const emEdicao = ref(false);

const estadoSecoesRoteiro = ref(new Map<string, dadosEdicao>());
const estadoSecoesOrdemDia = ref(new Map<number, Map<string, dadosEdicao>>());

const resetarEstadoSecoesRoteiro = () => {
  for(const key of estadoSecoesRoteiro.value.keys()){
      estadoSecoesRoteiro.value.set(key, {emEdicao: false, msgEdicao: ''});
    }
}

const resetarEstadoSecoesOrdemDia = () => {
  for (const [outerKey, innerMap] of estadoSecoesOrdemDia.value.entries()) {
      for (const [innerKey, innerValue] of innerMap.entries()) {
          innerMap.set(innerKey, {emEdicao: false, msgEdicao: ''});
      }
    }
}

watch(contador, (novoValor) => {
  if(emEdicao.value && novoValor >= 5){
    contador.value = 0;
    emEdicao.value = false;
    resetarEstadoSecoesRoteiro();
    resetarEstadoSecoesOrdemDia();
  }
});

const mensagemEdicao = '%s está editando esta seção do documento.';

const handleMensagemRoteiro = (message) => {
  if(message.sessionId !== sessionId.value){
    let keys = Object.keys(message.campoValor);
    contador.value = 0;
    emEdicao.value = true;
    for(let k of keys){
      roteiroEmEdicao.value[k] = message.campoValor[k];
      estadoSecoesRoteiro.value.set(k, {emEdicao: true, 
                    msgEdicao: mensagemEdicao.replace('%s', message.sessionId)});
    }
  }
};

const handleMensagemOrdemDia = (message) => {
  if(message.sessionId !== sessionId.value){
    contador.value = 0;
    emEdicao.value = true;
    let key = Object.keys(message.campoValor);
    for(let k of key){
      roteiroEmEdicao.value.ordemDia[message.indexSessao].subsessao
                                    [message.indexSubsessao].proposicoes
                                    [message.indexProposicao].roteiro
                                    [k] = message.campoValor[k];
      let indexUnico = IndexingUtils.calcularIndexUnico(message.indexSessao, message.indexSubsessao, message.indexProposicao);
      let estadoCampos = estadoSecoesOrdemDia.value.get(indexUnico);
      if(!estadoCampos){
        estadoCampos = new Map();
        estadoSecoesOrdemDia.value.set(indexUnico, estadoCampos);
      }                         
      estadoCampos.set(k, {emEdicao: true, msgEdicao: mensagemEdicao.replace('%s', message.sessionId)});
    }
  }
}

const enviarAtualizacaoCampo = (campo: string) => {
  if(isEdicao.value){
      WebSocketService.sendMessage(topicoRoteiroCampo.value,
            {[campo]: roteiroEmEdicao.value[campo]});
    }
};

const enviarAtualizacaoOrdemDia = (msgOrdemDia) => {
  if(isEdicao.value){
      WebSocketService.sendMessage(topicoOrdemDia.value, msgOrdemDia);
  }
};

const enviarTerminoEdicaoCampo = () => {
  if(isEdicao.value){
    salvar();
  }
};

const showModal = ref<boolean>(false);

const atualizarOrdemDia = async () => {
  processandoMenuLateral.value = true;
  processandoOrdemDia.value = true;
  try{
    const {data} = await axios.get(`/v1/roteiros/${roteiroEmEdicao.value.codRoteiroPresidente}/ordemDia`);
    roteiroEmEdicao.value.ordemDia = data;
  } catch {
    msg.showError("Erro ao atualizar ordem do dia");
  } finally {
    processandoMenuLateral.value = false;
    processandoOrdemDia.value = false;
  }
}

//Mounted | Unmounted
onMounted(() => {
  if(isEdicao.value){
    obterRoteiroParaEdicao();
    const codRoteiro = props.codRoteiroPresidente;
    roteiroEmEdicao.value.codRoteiroPresidente = codRoteiro;
    sessionId.value = WebSocketService
      .connect(codRoteiro, handleMensagemRoteiro, handleMensagemOrdemDia);
    setInterval(() => {
      if(emEdicao.value){
        contador.value += 1;
      }
    }, 1000);
  }
});

onUnmounted(() => {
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
        <InputEditavel class="mb-4" v-model="roteiroEmEdicao.apelido"/>
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">Orgão <span class="text-danger">*</span></h5>
            <div>
              <BFormRadio v-model="roteiroEmEdicao.categoriaOrgao" name="tipoOrgao" 
                :value="CategoriaOrgao.Plenario">Plenário</BFormRadio>
              <BFormRadio v-model="roteiroEmEdicao.categoriaOrgao" name="tipoOrgao" 
                :value="CategoriaOrgao.Comissao">Comissão</BFormRadio>
            </div>
          </div>
        </div>

        <div v-if="roteiroEmEdicao.categoriaOrgao" v-b-tooltip.hover.top title="my title">
          <div class="card mt-4 p-2">
            <h5 class="card-title">Sessão/Reunião</h5>
            <div class="card-body">
              <AutocompleteAsync id="plenario-reuniao" 
                                 api-url="/v1/reunioes/180/selectOptions"
                                 :disabled="roteiroEmEdicao.reuniao !== null 
                                            || roteiroEmEdicao.reuniao !== undefined" 
                                 v-model="reuniaoSelecionada" />
            </div>
          </div>

          <div class="card mt-4 p-2">
            <h5 class="card-title">Seções do Documento</h5>

            <SecaoDocumento
                id="abertura"
                titulo="Abertura"
                :em-edicao="estadoSecoesRoteiro.get('abertura')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('abertura')?.msgEdicao"
                v-model="roteiroEmEdicao.abertura"
                @keyup="() => enviarAtualizacaoCampo('abertura')"
                @blur="() => enviarTerminoEdicaoCampo()"
                v-if="exibirAbertura" /> 

            <SecaoDocumento
                id="atas"
                titulo="Atas"
                :em-edicao="estadoSecoesRoteiro.get('atas')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('atas')?.msgEdicao"
                v-model="roteiroEmEdicao.atas"
                @keyup="() => enviarAtualizacaoCampo('atas')"
                @blur="() => enviarTerminoEdicaoCampo()"/>

            <SecaoDocumento
                id="secaoExpediente"
                titulo="Expediente"
                :row="3"
                v-model="roteiroEmEdicao.linkDoc"
                :em-edicao="estadoSecoesRoteiro.get('linkDoc')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('linkDoc')?.msgEdicao"
                @keyup="() => enviarAtualizacaoCampo('linkDoc')"
                @blur="() => enviarTerminoEdicaoCampo()"/>

            <SecaoDocumento
                id="secaoLinkExpediente"
                titulo="Link Expediente"
                :row="1"
                :esconder-text-area="true"
                v-model="roteiroEmEdicao.linkExpediente">
                <template #conteudoSecao>
                  <InputLink label="Link Expediente"
                  v-model="roteiroEmEdicao.linkExpediente"
                  :em-edicao="estadoSecoesRoteiro.get('linkExpediente')?.emEdicao"
                  :msg-edicao="estadoSecoesRoteiro.get('linkExpediente')?.msgEdicao"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  @keyup="() => enviarAtualizacaoCampo('linkExpediente')"
                  ></InputLink>
                </template>
            </SecaoDocumento>

            <div class="card mt-4 p-2" v-if="roteiroEmEdicao.reuniao 
                                            && roteiroEmEdicao.inversaoPautas.length > 0">
              <h5 class="card-title">Inversão de pauta</h5>
              <div class="card-body">
                <SecaoDocumento id="secaoInversaoPauta" :row="3" v-model="roteiroEmEdicao.inversaoPautas" />
              </div>
            </div>

          <OrdemDia
              :sessoes="roteiroEmEdicao.ordemDia"
              :processando-ordem-dia="processandoOrdemDia"
              :estado-edicao="estadoSecoesOrdemDia"
              :mensagem-edicao="mensagemEdicao"
              @mudanca-ordem-dia="enviarAtualizacaoOrdemDia"
              @blur="salvar()"/>
            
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
                id="secaoEncerramento"
                v-if="roteiroEmEdicao.tipoCancelamento
                && (roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Encerramento
                          || roteiroEmEdicao.motivoCancelamento)"
                :titulo="roteiroEmEdicao.tipoCancelamento"
                :row="3"
                v-model="roteiroEmEdicao.encerramento"
                :em-edicao="estadoSecoesRoteiro.get('encerramento')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('encerramento')?.msgEdicao"
                @blur="() => enviarTerminoEdicaoCampo()"
                @keyup="() => enviarAtualizacaoCampo('encerramento')"/>
          </div>
        </div>
      </div>
      <div class="col-3">
        <MenuRoteiro @salvar="salvar" 
                     @gerar-pdf="() => showModal = true" 
                     @atualizar-ordem-dia="atualizarOrdemDia"
                     :processando="processandoMenuLateral" />
        <b-modal v-model="showModal" size="lg" title="Visualizar PDF" hide-footer>
            <VisualizadorPDF v-if="showModal" :roteiro-em-edicao="roteiroEmEdicao"/>
        </b-modal>
      </div>
    </div>
</div>
</template>

<style scoped>

</style>