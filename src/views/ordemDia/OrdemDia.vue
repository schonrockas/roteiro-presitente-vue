<script setup lang="ts">
import {OradorPorTipo, Proposicao, Sessao, TipoOrador, TipoProcedimental} from "@/models/roteiro";
import {computed, onUpdated, ref, watch} from "vue";
import CollapseWrapper from "@/components/CollapseWrapper.vue";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import IndexingUtils from "@/utils/indexing";
import ItemProcedimental from "./ItemProcedimental.vue";
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { SelectOption } from "@/components/AutocompleteAsync.vue";
import { BButton } from "bootstrap-vue-next";
import axios from "@/plugins/axios";
import { useEstadoEdicaoSimultanea } from "@/composables/useEstadoEdicaoSimultanea";
import Oradores from "../orador/Oradores.vue";
import SecaoAvulsa from "@/components/SecaoAvulsa.vue";
import { useHandleApresentacao } from "@/composables/useHandleApresentacao";

const store = useRoteiroStore();

export interface OrdemDiaProps {
    processandoOrdemDia: boolean
}

const props = defineProps<OrdemDiaProps>();
const sessoes = computed(() => store.roteiroEmEdicao.ordemDia);

const emit = defineEmits(['mudancaOrdemDia', 'blur', 'mudancaSecaoAvulsa', 'mudancaProcedimental']);

const procesando = ref(false);

watch(() => props.processandoOrdemDia, (novoValor) => {
  procesando.value = novoValor;
});

const {estadoSecoesOrdemDia} = useEstadoEdicaoSimultanea();

const emitirModificacaoOrdemDia = (indexSessao, indexSubsessao, 
            indexProposicao, nomeCampo, valor) => {
    emit('mudancaOrdemDia', {
      'indexSessao': indexSessao,
      'indexSubsessao': indexSubsessao,
      'indexProposicao': indexProposicao,
      [nomeCampo] : valor
    });
}

const emitirMudancaSecaoAvulsa = (indexSessao, indexSubsessao, 
      indexProposicao, codigoSecao, titulo, valor) => {
        emit('mudancaSecaoAvulsa', {
            'indexSessao': indexSessao,
            'indexSubsessao': indexSubsessao,
            'indexProposicao': indexProposicao,
            codigoSecao,
            titulo,
            valor
          });
}

const emitirMudancaProcedimental = (indexSessao, indexSubsessao, 
                          indexProposicao, indexProcedimental, tipoProcedimental, 
                          nomeCampo, valor) => {
        emit('mudancaProcedimental', {
          indexSessao, indexSubsessao, indexProposicao,indexProcedimental, tipoProcedimental, 
          [nomeCampo] : valor
        });
}

const proposicaoSelecionada = ref<SelectOption>();
const exibirSelectProposicao = ref(false);

const adicionarProposicao = () => {
  if(proposicaoSelecionada.value){
    procesando.value = true;
    axios.get<Proposicao>(`/v1/ordemDia/proposicoes/${proposicaoSelecionada.value.value}/orgao/180`)
      .then(({data}) => {
        store.roteiroEmEdicao.adicionarProposicaoRascunho(data);
        proposicaoSelecionada.value = undefined;
      })
      .finally(() => {
        procesando.value = false;
      });
  }
}

watch(() => store.roteiroEmEdicao.ordemDia, () => {
  atualizarOradores();
});

const atualizarOradores = () => {
  const proposicoes = store.roteiroEmEdicao.obterProposicoesMap();
  const promises = [];
  for(let proposicao of proposicoes.values()){
    let promise = axios
    .get<OradorPorTipo>(`/v1/oradores/orgao/180/proposicao/${proposicao.codProposicao}`)
    .then(({data}) => {
      proposicao.roteiro.oradoresDiscussao = data[TipoOrador.DISCUSSAO];
      proposicao.roteiro.oradoresEncaminhamento = data[TipoOrador.ENCAMINHAMENTO];
    });
    promises.push(promise);
    
  }
  return Promise.all(promises);
}

defineExpose({
  atualizarOradores
});

const {proposicaoEmApresentacao} = useHandleApresentacao(store.roteiroEmEdicao);

onUpdated(() => {
  console.log("atualizou a ordem do dia");
})

</script>

<template>
  <div class="card mt-4 p-2">
    <div class="d-flex justify-content-between align-items-center">
      <h5 class="card-title">Ordem do Dia</h5>
      <BButton variant="success" 
          @click="() => exibirSelectProposicao = !exibirSelectProposicao">
          <font-awesome-icon v-if="exibirSelectProposicao" icon="fa-minus" />
          <font-awesome-icon v-else icon="fa-plus" />
      </BButton>
    </div>
    <hr class="mt-2 mb-3">   
    <BSpinner  v-if="procesando" variant="success"/>
    <div v-else class="card-body">
      <div v-if="exibirSelectProposicao" class="row">
          <div class="col-10">
            <AutocompleteAsync id="plenario-reuniao" 
                              api-url="/v1/ordemDia/proposicoes.select" 
                              v-model="proposicaoSelecionada"
                              class="mb-4" />
          </div>
          <div class="col-2">
            <BButton variant="success"
                    :disabled="procesando"
                    class="d-block w-100" 
                    @click="adicionarProposicao">Salvar</BButton>
          </div>
      </div>
      <div v-if="sessoes.length == 0">
          <span>Não foram encontrados itens para a reunião selecionada.</span>
      </div>
      <div v-else v-for="(sessao, indexSessao) in sessoes">
        <h5 >{{`${sessao.letra} - ${sessao.titulo}`}}</h5>
        <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
          <span class="text-danger"><Strong>{{subsessao.titulo}}</Strong></span>
          <CollapseWrapper v-for="(proposicao, indexProposicao) in subsessao.proposicoes"
                          :collapse-id="`collapse-${proposicao.codProposicao}`"
                          v-model="store.visibilidadeColapsos['proposicao-' + proposicao.codProposicao]"
                          :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                          :label="proposicao.tituloFormatado" 
                          :id="`div-proposicao-${proposicao.codProposicao}`"
                          v-show="store.recuperarVisibilidade('proposicao-' + proposicao.codProposicao)">
            <template #conteudo>
              <div class="mt-2">
                <p>{{proposicao.subTitulo}}</p>
                <p>{{proposicao.sinopse}}</p>

                <ItemProcedimental 
                  v-if="proposicao.procedimentais 
                      && proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]" 
                      v-model="proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]" 
                    @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        campoValor.indexProcedimental,  TipoProcedimental.RETIRADA_PAUTA, 
                                        campoValor.campo, campoValor.valor)"
                    @blur="emit('blur')"/>
                    
                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('parecerDoRelator-' + proposicao.codProposicao)"
                    :id="`parecerDoRelator-${proposicao.codProposicao}`"
                    titulo="Leitura do Parecer"
                    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')?.msgEdicao"
                    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')?.emEdicao"
                    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'parecerDoRelator'"  
                    v-model="proposicao.roteiro.parecerDoRelator"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'parecerDoRelator',proposicao.roteiro.parecerDoRelator)"
                    @blur="emit('blur')"/>

                <SecaoAvulsa 
                    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                    @keyup="(codigo) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, codigo, '', '')"
                    v-model="proposicao.roteiro.secoesParecerDoRelator" />

                <ItemProcedimental 
                  class="mt-4"
                  v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]" 
                  v-model="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]" 
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        campoValor.indexProcedimental,  TipoProcedimental.ADIAMENTO_DISCUSSAO, 
                                        campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>

              
                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('discussao-' + proposicao.codProposicao)"
                    :id="`discussao-${proposicao.codProposicao}`"
                    titulo="Discussão"
                    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')?.msgEdicao"
                    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')?.emEdicao"
                    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
                    v-model="proposicao.roteiro.discussao" 
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'discussao', proposicao.roteiro.discussao)"
                    @blur="emit('blur')" />

                <Oradores
                  v-show="store.recuperarVisibilidade('discussao-' + proposicao.codProposicao)"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                  v-if="proposicao.roteiro.oradoresDiscussao && proposicao.roteiro.oradoresDiscussao.length > 0"
                  :oradores="proposicao.roteiro.oradoresDiscussao"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
                />

              <SecaoDocumento
                v-show="store.recuperarVisibilidade('discussao-' + proposicao.codProposicao)"
                :id="`encerramento-discussao-${proposicao.codProposicao}`"
                titulo="Discussão (encerramento)"
                :msg-edicao="estadoSecoesOrdemDia
                .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('encerramentoDiscussao')?.msgEdicao"
                :em-edicao="estadoSecoesOrdemDia
                .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('encerramentoDiscussao')?.emEdicao"
                :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
                v-model="proposicao.roteiro.encerramentoDiscussao" 
              @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'encerramentoDiscussao', proposicao.roteiro.encerramentoDiscussao)"
                @blur="emit('blur')" />


                 <SecaoAvulsa 
                    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                    @keyup="(codigo) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, codigo, '', '')"
                    v-model="proposicao.roteiro.secoesEncerramentoDiscussao" />

                  <ItemProcedimental
                      class="mt-4" 
                      v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]" 
                      v-model="proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]" 
                      @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        campoValor.indexProcedimental,  TipoProcedimental.ENCERRAMENTO_DISCUSSAO, 
                                        campoValor.campo, campoValor.valor)"
                      @blur="emit('blur')" />

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('replica-' + proposicao.codProposicao)"
                    :id="`replica-${proposicao.codProposicao}`"
                    titulo="Réplica do Relator"
                    :msg-edicao="estadoSecoesOrdemDia
                                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.msgEdicao"
                    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.emEdicao"
                    v-model="proposicao.roteiro.replica"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'replica', proposicao.roteiro.replica)"
                              @blur="emit('blur')"/>

                <SecaoAvulsa 
                    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                    @keyup="(codigo) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, codigo, '', '')"
                    v-model="proposicao.roteiro.secoesReplica" />

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('anuncioVotacao-' + proposicao.codProposicao)"
                    :id="`anuncioVotacao-${proposicao.codProposicao}`"
                    titulo="Anúncio da Votação"
                    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.msgEdicao"
                    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.emEdicao"
                    v-model="proposicao.roteiro.anuncioVotacao"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'anuncioVotacao', proposicao.roteiro.anuncioVotacao)" 
                    @blur="emit('blur')"/>

                  <SecaoAvulsa
                    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                    @keyup="(codigo) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, codigo, '', '')"
                    v-model="proposicao.roteiro.secoesAnuncioVotacao" />

                  <ItemProcedimental
                      class="mt-4" 
                      v-if="proposicao.procedimentais 
                          && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]" 
                          v-model="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]" 
                          @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        campoValor.indexProcedimental,  TipoProcedimental.ADIAMENTO_VOTACAO, 
                                        campoValor.campo, campoValor.valor)"
                      @blur="emit('blur')" />

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)"
                    :id="`encaminhamento-${proposicao.codProposicao}`"
                    titulo="Encaminhamento"
                    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.msgEdicao"
                    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.emEdicao"
                    v-model="proposicao.roteiro.andamento"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'andamento', proposicao.roteiro.andamento)" 
                    @blur="emit('blur')"/>

                  <Oradores 
                    v-if="proposicao.oradoresEncaminhamento && proposicao.oradoresEncaminhamento.length > 0"
                    :oradores="proposicao.oradoresEncaminhamento"
                  />

                  <ItemProcedimental
                      class="mt-4" 
                      v-if="proposicao.procedimentais 
                          && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]" 
                  v-model="proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]" 
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                    campoValor.indexProcedimental,  TipoProcedimental.VOTACAO_NOMINAL, 
                                    campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>


              <SecaoDocumento
                  v-show="store.recuperarVisibilidade('replica-' + proposicao.codProposicao)"
                  :id="`replica-${proposicao.codProposicao}`"
                  titulo="Réplica do Relator"
                  :msg-edicao="estadoSecoesOrdemDia
                                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.msgEdicao"
                  :em-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.emEdicao"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'replica'"
                  v-model="proposicao.roteiro.replica"
                @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                    indexProposicao, 
                                    'replica', proposicao.roteiro.replica)"
                            @blur="emit('blur')"/>

              <SecaoDocumento
                  v-show="store.recuperarVisibilidade('anuncioVotacao-' + proposicao.codProposicao)"
                  :id="`anuncioVotacao-${proposicao.codProposicao}`"
                  titulo="Anúncio da Votação"
                  :msg-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.msgEdicao"
                  :em-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.emEdicao"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'anuncioVotacao'"
                  v-model="proposicao.roteiro.anuncioVotacao"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                    indexProposicao, 
                                    'anuncioVotacao', proposicao.roteiro.anuncioVotacao)" 
                  @blur="emit('blur')"/>

                  <SecaoAvulsa 
                      :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                      @keyup="(codigo) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                          indexProposicao, codigo, '', '')"
                      v-model="proposicao.roteiro.secoesVotacao" />

              <ItemProcedimental
                  class="mt-4" 
                  v-if="proposicao.procedimentais 
                      && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]" 
                      v-model="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]" 
                      @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                    campoValor.indexProcedimental,  TipoProcedimental.ADIAMENTO_VOTACAO, 
                                    campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')" />

              <SecaoDocumento
                  v-show="store.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)"
                  :id="`encaminhamento-${proposicao.codProposicao}`"
                  titulo="Encaminhamento"
                  :msg-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.msgEdicao"
                  :em-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.emEdicao"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'andamento'"
                  v-model="proposicao.roteiro.andamento"
                @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                    indexProposicao, 
                                    'andamento', proposicao.roteiro.andamento)" 
                  @blur="emit('blur')"/>

              <Oradores
                v-show="store.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)" 
                :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                v-if="proposicao.roteiro.oradoresEncaminhamento && proposicao.roteiro.oradoresEncaminhamento.length > 0"
                :oradores="proposicao.roteiro.oradoresEncaminhamento"
                :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'andamento'"
              />

              <ItemProcedimental
                  class="mt-4" 
                  v-if="proposicao.procedimentais 
                      && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]" 
                      v-model="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]" 
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                campoValor.indexProcedimental,  TipoProcedimental.VOTACAO_NOMINAL, 
                                campoValor.campo, campoValor.valor)"
                @blur="emit('blur')"/>

              <SecaoDocumento
                  v-show="store.recuperarVisibilidade('orientacaoBancada-' + proposicao.codProposicao)"
                  :id="`orientacaoBancada-${proposicao.codProposicao}`"
                  titulo="Orientação de bancada"
                  :msg-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')?.msgEdicao"
                  :em-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')?.emEdicao"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'bancada'"
                  v-model="proposicao.roteiro.bancada"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                    indexProposicao, 
                                    'bancada', proposicao.roteiro.bancada)"
                  @blur="emit('blur')" />

              <SecaoDocumento
                  v-show="store.recuperarVisibilidade('votacao-' + proposicao.codProposicao)"
                  :id="`votacao-${proposicao.codProposicao}`"
                  titulo="Votação"
                  :msg-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')?.msgEdicao"
                  :em-edicao="estadoSecoesOrdemDia
                  .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')?.emEdicao"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'votacao'"
                  v-model="proposicao.roteiro.votacao"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, indexProposicao, 'votacao', proposicao.roteiro.votacao)"
                  @blur="emit('blur')"/>

              <SecaoAvulsa 
                  :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                  @keyup="(codigo) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                      indexProposicao, codigo, 
                                      proposicao.secaoAvulsa[codigo]?.titulo, 
                                      proposicao.secaoAvulsa[codigo]?.valor)"
                  v-model="proposicao.secaoAvulsa" />

              <ItemProcedimental
                    class="mt-4" 
                    v-if=" proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.DESTAQUE]" 
                    v-model="proposicao.procedimentais[TipoProcedimental.DESTAQUE]" 
                    @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                  campoValor.indexProcedimental,  TipoProcedimental.DESTAQUE, 
                                  campoValor.campo, campoValor.valor)"
                    @blur="emit('blur')"/>      
              </div>
            </template>
          </CollapseWrapper>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>