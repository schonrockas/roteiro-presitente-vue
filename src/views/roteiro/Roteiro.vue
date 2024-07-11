<script setup lang="ts">
import {ref, watch} from "vue";
import MenuRoteiro from "@/components/MenuRoteiro.vue";
import AutocompleteAsync from "@/components/AutocompleteAsync.vue";
import Roteiro, {CategoriaOrgao, TipoEncerramento} from "@/models/roteiro";
import SecaoDocumento from "@/components/SecaoDocumento.vue";

defineProps<{codRoteiroPresidente?: string}>();

const roteiroEmEdicao = ref<Roteiro>(new Roteiro());
const sessaoSelecionada = ref('');

watch(() => roteiroEmEdicao.value.tipoCancelamento,
    (novoTipoCancelamento) => {
      if(novoTipoCancelamento === TipoEncerramento.Encerramento){
        roteiroEmEdicao.value.motivoCancelamento = null;
      }
});

watch(sessaoSelecionada, (novaSessao => {
  if(novaSessao){
    //TODO buscar a reuniao selecionada para incluir nos textos padrão.
    roteiroEmEdicao.value.abertura = roteiroEmEdicao.value.abertura
        .replace("{titulo}", novaSessao.text);
  }
}));



</script>

<template>
  <div class="row">
    <div class="col-9 mt-4 overflow-y-auto menu-items">
      <div class="card">
        <div class="card-body">
          <h5 class="card-title">Orgão <span class="text-danger">*</span></h5>

          <div>
            <BFormRadio v-model="roteiroEmEdicao.categoriaOrgao"
                        name="tipoOrgao"
                        :value="CategoriaOrgao.Plenario">Plenário</BFormRadio>
            <BFormRadio v-model="roteiroEmEdicao.categoriaOrgao"
                        name="tipoOrgao"
                        :value="CategoriaOrgao.Comissao">Comissão</BFormRadio>
          </div>
        </div>
      </div>

      <div v-if="roteiroEmEdicao.categoriaOrgao">
        <div class="card mt-4 p-2">
          <h5 class="card-title">Sessão/Reunião</h5>
          <div class="card-body">
            <AutocompleteAsync id="plenario-reuniao"
                               api-url="/v1/roteiros/selectOptions/reunioes/180"
                               v-model="sessaoSelecionada"></AutocompleteAsync>
          </div>
        </div>


        <div class="card mt-4 p-2">
          <h5 class="card-title">Seções do Documento</h5>

          <SecaoDocumento
              id="secaoAbertura"
              titulo="Abertura"
              v-model="roteiroEmEdicao.abertura"/>

          <SecaoDocumento
              id="secaoAtas"
              titulo="Atas"
              v-model="roteiroEmEdicao.atas"/>

          <SecaoDocumento
              id="secaoExpediente"
              titulo="Expediente"
              row="3"
              v-model="roteiroEmEdicao.linkDoc"/>

          <SecaoDocumento
              id="secaoLinkExpediente"
              titulo="Link Expediente"
              row="1"
              v-model="roteiroEmEdicao.linkExpediente"/>

          <div class="card mt-4 p-2">
            <h5 class="card-title">Inversão de pauta</h5>
            <div class="card-body">
              <SecaoDocumento
                  id="secaoInversaoPauta"
                  row="3"
                  v-model="roteiroEmEdicao.inversaoPautas"/>
            </div>
          </div>

          <div class="card mt-4 p-2">
            <h5 class="card-title">Ordem do Dia</h5>
            <hr class="mt-2 mb-3">
            <div class="card-body">
            </div>
          </div>

          <div class="card mt-4">
            <div class="card-body">
              <h5 class="card-title">Tipo de Finalização <span class="text-danger">*</span></h5>

              <div>
                <BFormRadio v-model="roteiroEmEdicao.tipoCancelamento"
                            name="tipoFinalizacao"
                            :value="TipoEncerramento.Encerramento">Encerramento</BFormRadio>
                <BFormRadio v-model="roteiroEmEdicao.tipoCancelamento"
                            name="tipoFinalizacao"
                            :value="TipoEncerramento.Cancelamento">Cancelamento</BFormRadio>
              </div>
            </div>
          </div>

          <div class="card mt-4"
               v-if="roteiroEmEdicao.tipoCancelamento === TipoEncerramento.Cancelamento">
            <div class="card-body">
              <h5 class="card-title">Motivo</h5>
                <b-form-select
                    v-model="roteiroEmEdicao.motivoCancelamento"
                    :options="[{value: 'Falta de Quórum', text: 'Falta de Quórum'},
                               {value: 'Abertura de Ordem do Dia', text: 'Abertura de Ordem do Dia'},
                               {value: 'Outros', text: 'Outros'}]" />
            </div>
          </div>

          <SecaoDocumento
              id="secaoEncerramento"
              v-if="roteiroEmEdicao.tipoCancelamento"
              :titulo="roteiroEmEdicao.tipoCancelamento"
              row="3"
              v-model="roteiroEmEdicao.linkDoc"/>
        </div>
      </div>
    </div>
    <div class="col-3">
      <MenuRoteiro></MenuRoteiro>
    </div>
  </div>
</template>

<style scoped>

</style>