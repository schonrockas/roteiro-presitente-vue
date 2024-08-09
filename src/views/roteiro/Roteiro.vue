<script setup lang="ts">
import {computed, onMounted, ref, watch} from "vue";
import MenuRoteiro from "@/components/MenuRoteiro.vue";
import AutocompleteAsync, {SelectOption} from "@/components/AutocompleteAsync.vue";
import Roteiro, {CategoriaOrgao, Reuniao, Sessao, TipoEncerramento} from "@/models/roteiro";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import axios from "@/plugins/axios";
import {MotivoCancelamento, TextoCancelamento, TextoPadrao} from "@/models/textoPadraoEnum";
import OrdemDia from "@/views/ordemDia/OrdemDia.vue";
import { useCustomToast } from "@/utils/MessageToast";
import InputLink from "@/components/InputLink.vue";
import { useRoute } from "vue-router";
import VuePdfEmbed from 'vue-pdf-embed'
import 'vue-pdf-embed/dist/styles/annotationLayer.css'
import 'vue-pdf-embed/dist/styles/textLayer.css'
export interface RoteiroProps {
  codRoteiroPresidente?: number
}
const props = defineProps<RoteiroProps>();
const roteiroEmEdicao = ref<Roteiro>(new Roteiro());
const reuniaoSelecionada = ref<SelectOption>();
const processando = ref(false);
const msg = useCustomToast();
const route = useRoute();
const pdfSource = ref<string | null>(null);
const showModal = ref<boolean>(false);
const numPages = ref<number>(0);
const pageNumber = ref<number>(1)

const isEdicao = computed(() => {
  return route.params.codRoteiroPresidente?.length > 0;
});

const obterRoteiroParaEdicao = () => {
  axios.get<Roteiro>(`/v1/roteiros/${props.codRoteiroPresidente}`)
      .then(({data}) => {
        Object.assign(roteiroEmEdicao.value, data);
        //TODO ver a melhor forma de obter a reunião selecionada.
        reuniaoSelecionada.value = data.reuniaoSelect;
      }).catch((error) => {
        msg.showError("Erro interno ao tentar obter o roteiro");
      });
}

onMounted(() => {
  if(isEdicao.value){
    console.log(route.params?.codRoteiroPresidente);
    obterRoteiroParaEdicao();
    roteiroEmEdicao.value.codRoteiroPresidente = props.codRoteiroPresidente;
  }
});

watch(reuniaoSelecionada, ( async (novaReuniao) => {
  if(novaReuniao && !isEdicao){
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
      // axios.get(`/v1/procedimental/reuniao/${data.codigo}`);
      axios.get<Sessao[]>(`/v1/ordemDia/orgao/180/reuniao/${data.codigo}`)
          .then(({data}) => {
            roteiroEmEdicao.value.ordemDia = data;
          });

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
  if(roteiroEmEdicao.value.motivoCancelamento) {
    roteiroEmEdicao.value.encerramento = TextoCancelamento[roteiroEmEdicao.value.motivoCancelamento];
  }
}

const salvar = async () => {
  try{
    processando.value = true;
    await axios.put("/v1/roteiros", roteiroEmEdicao.value);
    msg.showSuccess(`Roteiro ${roteiroEmEdicao.value.apelido} salvo com sucesso.`);
  } catch (error){
    msg.showError(`Erro interno ao tentar salvar roteiro: ${roteiroEmEdicao.value.apelido}`);
  } finally {
    processando.value = false;
  }
}

const gerarPDF = async () => {
  try {
    const response = await axios.post('/v1/roteiros/gerarPdf', roteiroEmEdicao.value, {
      headers: {
        'Content-Type': 'application/json'
      },
      responseType: 'arraybuffer' 
    });

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    pdfSource.value = url;

    showModal.value = true;
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = 'roteiro.pdf';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  }catch {
    msg.showError(`Erro interno ao tentar gerar PDF do roteiro: ${roteiroEmEdicao.value.apelido}`);
  } finally {
    processando.value = false;
  }
}

const onDocumentLoadSuccess = (pdf) => {
  numPages.value = pdf._pdfInfo.numPages;
};

const goToPreviousPage = () => {
  if (pageNumber.value > 1) {
    pageNumber.value--;
  }
};

const goToNextPage = () => {
  if (pageNumber.value < numPages.value) {
    pageNumber.value++;
  }
};

const downloadPDF = () => {
  if (pdfSource.value) {
    const link = document.createElement('a');
    link.href = pdfSource.value;
    link.download = 'roteiro.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
</script>

<template>
  <div>
    <div v-if="processando" class="d-flex justify-content-center mt-4">
      <BSpinner variant="success" />
    </div>
    <div class="row" v-else>
      <div class="col-9 mt-4 overflow-y-auto menu-items">
        <InputEditavel class="mb-2" v-model="roteiroEmEdicao.apelido"></InputEditavel>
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
              <AutocompleteAsync id="plenario-reuniao" api-url="/v1/reunioes/180/selectOptions" v-model="reuniaoSelecionada"></AutocompleteAsync>
            </div>
          </div>

          <div class="card mt-4 p-2">
            <h5 class="card-title">Seções do Documento</h5>

            <SecaoDocumento id="secaoAbertura" titulo="Abertura" v-model="roteiroEmEdicao.abertura" />
            <SecaoDocumento id="secaoAtas" titulo="Atas" v-model="roteiroEmEdicao.atas" />
            <SecaoDocumento id="secaoExpediente" titulo="Expediente" :row="3" v-model="roteiroEmEdicao.linkDoc" />
            <SecaoDocumento id="secaoLinkExpediente" titulo="Link Expediente" :row="1" :esconder-text-area="true" v-model="roteiroEmEdicao.linkExpediente">
              <template #conteudoSecao>
                <InputLink label="Link Expediente" v-model="roteiroEmEdicao.linkExpediente"></InputLink>
              </template>
            </SecaoDocumento>

            <div class="card mt-4 p-2" v-if="roteiroEmEdicao.reuniao && roteiroEmEdicao.inversaoPautas.length > 0">
              <h5 class="card-title">Inversão de pauta</h5>
              <div class="card-body">
                <SecaoDocumento id="secaoInversaoPauta" :row="3" v-model="roteiroEmEdicao.inversaoPautas" />
              </div>
            </div>

            <div class="card mt-4 p-2">
              <h5 class="card-title">Ordem do Dia</h5>
              <hr class="mt-2 mb-3">
              <div class="card-body">
                <OrdemDia :sessoes="roteiroEmEdicao.ordemDia" />
              </div>
            </div>

            <div class="card mt-4">
              <div class="card-body">
                <h5 class="card-title">Tipo de Finalização <span class="text-danger">*</span></h5>
                <div>
                  <BFormRadio v-model="roteiroEmEdicao.tipoCancelamento" name="tipoFinalizacao" :value="TipoEncerramento.Encerramento">Encerramento</BFormRadio>
                  <BFormRadio v-model="roteiroEmEdicao.tipoCancelamento" name="tipoFinalizacao" :value="TipoEncerramento.Cancelamento">Cancelamento</BFormRadio>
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

            <SecaoDocumento id="secaoEncerramento" v-if="roteiroEmEdicao.tipoCancelamento && (roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Encerramento || roteiroEmEdicao.motivoCancelamento)" :titulo="roteiroEmEdicao.tipoCancelamento" :row="3" v-model="roteiroEmEdicao.encerramento" />
          </div>
        </div>
      </div>
      <div class="col-3">
        <MenuRoteiro @salvar="salvar" @gerar-pdf="gerarPDF"></MenuRoteiro>
        <b-modal v-model="showModal" size="lg" title="Visualizar PDF" hide-footer>
          <div v-if="pdfSource">
            <VuePdfEmbed 
              :source="pdfSource" 
              :page="pageNumber" 
              @page-loaded="onDocumentLoadSuccess"
              style="width:100%; height:500px;"
            />
            <div class="d-flex justify-content-between align-items-center mt-2">
              <button @click="goToPreviousPage" :disabled="pageNumber <= 1" class="btn btn-primary">Página Anterior</button>
              <span>Página {{ pageNumber }} de {{ numPages }}</span>
              <button @click="goToNextPage" :disabled="pageNumber >= numPages" class="btn btn-primary">Próxima Página</button>
            </div>
            <div class="mt-2">
              <button @click="downloadPDF" class="btn btn-success">Baixar PDF</button>
            </div>
          </div>
        </b-modal>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>