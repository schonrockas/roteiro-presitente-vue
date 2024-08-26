<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref, watch} from "vue";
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
import InputEditavel from "@/components/InputEditavel.vue";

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

//TODO o que deve acontecer se mudar a reunião na edição de um roteiro que já tenha reunião?
watch(reuniaoSelecionada, ( async (novaReuniao) => {
  if(novaReuniao){
    try {
      const {data} = await axios.get<Reuniao>(`/v1/reunioes/${novaReuniao.value}`);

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
}));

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

const salvar = () => {
  processandoMenuLateral.value = true;
  axios.put("/v1/roteiros", store.roteiroEmEdicao)
    .then(({data}) => {
      if(!isEdicao.value){
        router.push(`/${data}`);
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

const isEdicao = computed(() => {
  return !!route.params.codRoteiroPresidente
});

const topicoRoteiroCampo = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/atualizar`
);

const topicoOrdemDia = computed(
  () => `roteiroPresidente/${store.roteiroEmEdicao.codRoteiroPresidente}/ordemDia/atualizar`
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
      store.roteiroEmEdicao[k] = message.campoValor[k];
      estadoSecoesRoteiro.value.set(k, {emEdicao: true, msgEdicao: mensagemEdicao.replace('%s', message.sessionId)});
    }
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
            {[campo]: store.roteiroEmEdicao[campo]});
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
const formattedJson = computed(() => JSON.stringify(store.roteiroEmEdicao, null, 2));

watch(() => store.roteiroEmEdicao, () => {
    console.log('store.roteiroEmEdicao changed'); 
}, { deep: true }); 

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

//Mounted | Unmounted
onMounted(() => {
  if(isEdicao.value){
    obterRoteiroParaEdicao();
    const codRoteiro = props.codRoteiroPresidente;
    store.roteiroEmEdicao.codRoteiroPresidente = codRoteiro;
    sessionId.value = WebSocketService
      .connect(codRoteiro, handleMensagemRoteiro, handleMensagemOrdemDia);
    setInterval(() => {
      if(emEdicao.value){
        contador.value += 1;
      }
    }, 1000);
  }
});

onBeforeUnmount(() => {
  store.$reset();
  WebSocketService.disconnect();
});


const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const scrollToBottom = () => {
  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: 'smooth'
  });
};

const adicionarSecaoAvulsa = () => {
  const index = store.roteiroEmEdicao.secaoAvulsa.length + 1;
  const titulo = 'Titulo ' + index + ' (clique para editar)';
  store.roteiroEmEdicao.secaoAvulsa.push({titulo: titulo, valor: ''});
};

const removerSecaoAvulsa = (index) => {
  store.roteiroEmEdicao.secaoAvulsa.splice(index, 1);
};

</script>

<template>
  <div>
    <div v-if="processandoObterRoteiro" class="d-flex justify-content-center mt-4" >
      <BSpinner variant="success" />
    </div>
    <div v-else class="row">
      <div class="col-9 mt-4 overflow-y-auto menu-items">
        <InputEditavel class="mb-4" v-model="store.roteiroEmEdicao.apelido"/>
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
                                 api-url="/v1/reunioes/180/selectOptions" 
                                 v-model="reuniaoSelecionada" />
            </div>
          </div>

          <!-- Permitir a inclusão de uma seção avulsa na estrutura do roteiro (ex: criar uma seção Abertura que viria com o text box para digitação); -->

          <!-- <div class="d-flex justify-content-end mt-4">
            <button @click="adicionarSecaoAvulsa" class="btn btn-outline-primary mb-3">
              Adicionar seção avulsa
            </button>
          </div>
          
           <div v-for="(campo, index) in store.roteiroEmEdicao.secaoAvulsa" :key="index" class="mb-3">
           <div class="card mt-4">
            <div class="card-body div-custom-fields">
                <div class="d-flex justify-content-between align-items-center col-11 mb-2">
                  <InputEditavel  v-model="campo.titulo" />
                </div>
                <textarea
                  v-model="campo.valor"
                  placeholder="Valor"
                  class="form-control"
                ></textarea>
                <button @click="removerSecaoAvulsa(index)" class="btn btn-danger btn-sm position-absolute top-0 end-0 m-2">
                  <font-awesome-icon :icon="['fas', 'trash-can']" />
                </button>
              </div>
            </div>
          </div> -->

          <SecaoAvulsa :secao-avulsa="store.roteiroEmEdicao.secaoAvulsa" />

          <div class="card mt-4 p-2">
            <h5 class="card-title">Seções do Documento</h5>

            <div id="div-sessao-abertura">
              <SecaoDocumento
                  id="secao-abertura"
                  titulo="Abertura"
                  :em-edicao="estadoSecoesRoteiro.get('abertura')?.emEdicao"
                  :msg-edicao="estadoSecoesRoteiro.get('abertura')?.msgEdicao"
                  v-model="store.roteiroEmEdicao.abertura"
                  @keyup="() => enviarAtualizacaoCampo('abertura')"
                  @blur="() => enviarTerminoEdicaoCampo()"
                  v-if="store.recuperarVisibilidade('abertura')" 
                  /> 
            </div>
            <SecaoDocumento
                id="atas"
                titulo="Atas"
                :em-edicao="estadoSecoesRoteiro.get('atas')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('atas')?.msgEdicao"
                v-model="store.roteiroEmEdicao.atas"
                @keyup="() => enviarAtualizacaoCampo('atas')"
                @blur="() => enviarTerminoEdicaoCampo()"/>

            <SecaoDocumento
                id="secaoExpediente"
                titulo="Expediente"
                :row="3"
                v-model="store.roteiroEmEdicao.linkDoc"
                :em-edicao="estadoSecoesRoteiro.get('linkDoc')?.emEdicao"
                :msg-edicao="estadoSecoesRoteiro.get('linkDoc')?.msgEdicao"
                @keyup="() => enviarAtualizacaoCampo('linkDoc')"
                @blur="() => enviarTerminoEdicaoCampo()"/>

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

            <div class="card mt-4 p-2" v-if="store.roteiroEmEdicao.reuniao && store.roteiroEmEdicao.inversaoPautas.length > 0">
              <h5 class="card-title">Inversão de pauta</h5>
              <div class="card-body">
                <SecaoDocumento id="secaoInversaoPauta" :row="3" v-model="store.roteiroEmEdicao.inversaoPautas" />
              </div>
            </div>

          <OrdemDia
              :processando-ordem-dia="processandoOrdemDia"
              :estado-edicao="estadoSecoesOrdemDia"
              :mensagem-edicao="mensagemEdicao"
              @mudanca-ordem-dia="enviarAtualizacaoOrdemDia"
              @blur="enviarTerminoEdicaoCampo"/>
            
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

            <div class="card mt-4">
              <div class="card-body">
                <div class="json-viewer">
                  <pre>{{ formattedJson }}</pre> 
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
      <div class="col-3">
        <MenuRoteiro @salvar="salvar" 
                     @gerar-pdf="() => showModal = true" 
                     @atualizar-ordem-dia="atualizarOrdemDia"
                     :processando="processandoMenuLateral" />
        <b-modal v-model="showModal" size="lg" title="Visualizar PDF" hide-footer>
            <VisualizadorPDF v-if="showModal" :roteiro-em-edicao="store.roteiroEmEdicao"/>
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
</style>