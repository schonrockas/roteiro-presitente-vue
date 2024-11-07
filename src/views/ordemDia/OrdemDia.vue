<script setup lang="ts">
import {Proposicao, TipoListaOrador, TipoProcedimental, TipoSecaoAvulsaOrdemDia} from '@/models/roteiro';
import {computed, ref, watch} from 'vue';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import IndexingUtils from '@/utils/indexing';
import ItemProcedimental from './ItemProcedimental.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {BButton} from 'bootstrap-vue-next';
import axios from '@/plugins/axios';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import Oradores from '../orador/Oradores.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import Destaques from '@/views/ordemDia/Destaques.vue';
import { useRoteiroEdicaoWs } from '@/composables/useRoteiroEdicaoWs';
import { useRoute } from 'vue-router';

const store = useRoteiroStore();
const sessionId = ref('');

export interface OrdemDiaProps {
    processandoOrdemDia: boolean
}

const {enviarAtualizacaoCampo} = useRoteiroEdicaoWs(store.roteiroEmEdicao, sessionId);


const props = defineProps<OrdemDiaProps>();
const sessoes = computed(() => store.roteiroEmEdicao.ordemDia);

const emit = defineEmits(['mudancaOrdemDia', 'blur', 'mudancaSecaoAvulsa', 
  'exclusaoSecaoAvulsa', 'mudancaProcedimental']);

const procesando = ref(false);

watch(() => props.processandoOrdemDia, (novoValor) => {
  procesando.value = novoValor;
});

const {estadoSecoesOrdemDia, estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();

const emitirModificacaoOrdemDia = (indexSessao, indexSubsessao, indexProposicao, nomeCampo, valor) => {
    emit('mudancaOrdemDia', {
      'indexSessao': indexSessao,
      'indexSubsessao': indexSubsessao,
      'indexProposicao': indexProposicao,
      [nomeCampo] : valor
    });
}

const emitirMudancaSecaoAvulsa = (indexSessao: number, indexSubsessao:number, 
      indexProposicao:number,codigoSecao:string, titulo:string, valor:string, 
      tipoSecaoAvulsa:TipoSecaoAvulsaOrdemDia) => {
        emit('mudancaSecaoAvulsa', {
            'indexSessao': indexSessao,
            'indexSubsessao': indexSubsessao,
            'indexProposicao': indexProposicao,
            codigoSecao,
            titulo,
            valor,
            tipoSecaoAvulsa
          });
}

const emitirExclusaoSecaoAvulsa = (indexSessao: number, indexSubsessao:number, 
      indexProposicao:number, indexSecao:number, tipoSecaoAvulsa:TipoSecaoAvulsaOrdemDia) => {
        emit('exclusaoSecaoAvulsa', {
          indexSessao,
          indexSubsessao,
          indexProposicao,
          indexSecao,
          tipoSecaoAvulsa
        });
}

const emitirMudancaProcedimental = (indexSessao, indexSubsessao, 
                          indexProposicao, tipoProcedimental, codRoteiroProcedimental,
                          nomeCampo, valor) => {
        emit('mudancaProcedimental', {
          indexSessao, indexSubsessao, indexProposicao, tipoProcedimental, codRoteiroProcedimental,
          [nomeCampo] : valor
        });
}

const emitirMudancaDestaque = (indexSessao, indexSubsessao,
                               indexProposicao, tipoProcedimental, indexProcedimental,
                               nomeCampo, valor) => {
  emit('mudancaProcedimental', {
    indexSessao, indexSubsessao, indexProposicao, tipoProcedimental, indexProcedimental,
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
    .get(`/v1/oradores/orgao/180/proposicao/${proposicao.codProposicao}`)
    .then(({data}) => {
      Object.assign(proposicao.roteiro.oradores, data);
    });
    promises.push(promise);
    
  }
  return Promise.all(promises);
}

defineExpose({
  atualizarOradores
});

const route = useRoute();

const isEdicao = computed(() => {
  return !!route.params.codRoteiroPresidente
});

const {campoEmApresentacao, proposicaoEmApresentacao, procedimentalEmApresentacao} = useHandleApresentacao(store.roteiroEmEdicao);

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
      
      <SecaoDocumento
              id="introducaoOrdemDia"
              v-show="store.recuperarVisibilidade('introducaoOrdemDia')"
              key="introducaoOrdemDia" 
              ancora="div-secao-introducaoOrdemDia"
              titulo="Introdução"
              :row="3"
              v-model="store.roteiroEmEdicao.introducaoOrdemDia"
              :is-apresentando="campoEmApresentacao === 'introducaoOrdemDia'"
              :em-edicao="estadoSecoesRoteiro.get('introducaoOrdemDia')?.emEdicao"
              :msg-edicao="estadoSecoesRoteiro.get('introducaoOrdemDia')?.msgEdicao"
              @keyup="() => enviarAtualizacaoCampo('introducaoOrdemDia')"/>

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

        <div class="mt-3 mb-3"></div>

        <h5 >{{`${sessao.letra} - ${sessao.titulo}`}}</h5>
        <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
          <span class="text-danger"><strong>{{subsessao.titulo}}</strong></span>
          <CollapseWrapper v-for="(proposicao, indexProposicao) in subsessao.proposicoes"
                          :collapse-id="`proposicao-${proposicao.codProposicao}`"
                          :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                          v-model="store.visibilidadeColapsos[proposicao.codProposicao]"
                          :label="proposicao.tituloFormatado" 
                          :id="`div-proposicao-${proposicao.codProposicao}`"
                          v-show="store.recuperarVisibilidade('proposicao-' + proposicao.codProposicao)">
            <template #conteudo>
              <div class="mt-2">
                <p>{{proposicao.subTitulo}}</p>

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('proposicao-ementa-' + proposicao.codProposicao)"
                    :id="`proposicao-ementa-${proposicao.codProposicao}`"
                    :ancora="`proposicao-ementa-${proposicao.codProposicao}`"
                    titulo="Ementa"
                    :msg-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('ementa')?.msgEdicao"
                    :em-edicao="estadoSecoesOrdemDia
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('ementa')?.emEdicao"
                    :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'ementa'"  
                    v-model="proposicao.roteiro.ementa"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'ementa',proposicao.roteiro.ementa)"
                    @blur="emit('blur')"/>

                <ItemProcedimental
                  :id="`votacao-nominal-retirada-pauta-${proposicao.codProposicao}`"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  :cod-proposicao="proposicao.codProposicao"
                  v-if="store.recuperarVisibilidade(`votacao-nominal-retirada-pauta-${proposicao.codProposicao}`) && proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>

                <ItemProcedimental
                  :id="`retirada-pauta-${proposicao.codProposicao}`"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  :cod-proposicao="proposicao.codProposicao"
                  v-if="store.recuperarVisibilidade(`retirada-pauta-${proposicao.codProposicao}`) && proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.RETIRADA_PAUTA]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                       TipoProcedimental.RETIRADA_PAUTA, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>


                <SecaoAvulsa
                  :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                  @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao,
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesEmenta')"
                  @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao,
                                              indexProposicao, indiceSecao, 'secoesEmenta')"
                  v-model="proposicao.roteiro.secoesEmenta" />
                    
                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('proposicao-parecerDoRelator-' + proposicao.codProposicao)"
                    :id="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"
                    :ancora="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"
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
                    @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesParecerDoRelator')"
                    @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao, 
                                              indexProposicao, indiceSecao, 'secoesParecerDoRelator')"
                    v-model="proposicao.roteiro.secoesParecerDoRelator" />

                <ItemProcedimental
                  :id="`votacao-nominal-adiamento-discussao-${proposicao.codProposicao}`"
                  :cod-proposicao="proposicao.codProposicao"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>

                <ItemProcedimental
                  :id="`adiamento-${proposicao.codProposicao}`"
                  :cod-proposicao="proposicao.codProposicao"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  v-show="store.recuperarVisibilidade(`adiamento-${proposicao.codProposicao}`)"
                  v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.ADIAMENTO_DISCUSSAO]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                        TipoProcedimental.ADIAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>

              
                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('discussao-' + proposicao.codProposicao)"
                    :id="`proposicao-discussao-${proposicao.codProposicao}`"
                    :ancora="`proposicao-discussao-${proposicao.codProposicao}`"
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
                  class="mt-2"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                  v-if="proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]
                        && proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO].length > 0"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                   && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
                />

                <SecaoDocumento
                  v-show="store.recuperarVisibilidade('discussao-' + proposicao.codProposicao)"
                  :id="`encerramento-discussao-${proposicao.codProposicao}`"
                  :ancora="`proposicao-encerramento-discussao-${proposicao.codProposicao}`"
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
                  @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesEncerramentoDiscussao')"
                  @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao, 
                                              indexProposicao, indiceSecao, 'secoesEncerramentoDiscussao')"
                  v-model="proposicao.roteiro.secoesEncerramentoDiscussao" />

                <ItemProcedimental
                  :id="`votacao-nominal-encerramento-${proposicao.codProposicao}`"
                  class="mt-4"
                  :cod-proposicao="proposicao.codProposicao"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                      TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')" />

                <ItemProcedimental
                    :id="`encerramento-${proposicao.codProposicao}`"
                    :cod-proposicao="proposicao.codProposicao"
                    :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                    v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]"
                    :procedimentais="proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]"
                    :oradores="proposicao.roteiro.oradores[TipoListaOrador.ENCERRAMENTO_DISCUSSAO]"
                    @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                      TipoProcedimental.ENCERRAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                    @blur="emit('blur')" />

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('replica-' + proposicao.codProposicao)"
                    :id="`proposicao-replica-${proposicao.codProposicao}`"
                    :ancora="`proposicao-replica-${proposicao.codProposicao}`"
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

                <SecaoAvulsa 
                    :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                     @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesReplica')"
                     @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao, 
                                              indexProposicao, indiceSecao, 'secoesReplica')"
                     v-model="proposicao.roteiro.secoesReplica" />

               
                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('anuncioVotacao-' + proposicao.codProposicao)"
                    :id="`proposicao-anuncioVotacao-${proposicao.codProposicao}`"
                    :ancora="`proposicao-anuncioVotacao-${proposicao.codProposicao}`"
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
                  @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesAnuncioVotacao')"
                  @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao, 
                                              indexProposicao, indiceSecao, 'secoesAnuncioVotacao')"
                  v-model="proposicao.roteiro.secoesAnuncioVotacao" />

                <ItemProcedimental
                  :id="`votacao-nominal-adiamento-votacao-${proposicao.codProposicao}`"
                  class="mt-4"
                  :cod-proposicao="proposicao.codProposicao"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                      TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')" />

                <ItemProcedimental
                    :id="`adiamentoVotacao-${proposicao.codProposicao}`"
                    :cod-proposicao="proposicao.codProposicao"
                    v-show="store.recuperarVisibilidade('adiamentoVotacao-' + proposicao.codProposicao)"
                    :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                    v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                    :procedimentais="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                    :oradores="proposicao.roteiro.oradores[TipoListaOrador.ADIAMENTO_VOTACAO]"
                    @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                      TipoProcedimental.ADIAMENTO_VOTACAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                    @blur="emit('blur')" />

                <SecaoDocumento
                      v-show="store.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)"
                      :id="`proposicao-andamento-${proposicao.codProposicao}`"
                      :ancora="`proposicao-andamento-${proposicao.codProposicao}`"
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

                <SecaoAvulsa
                  :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                  @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao,
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesEncaminhamento')"
                  @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao,
                                              indexProposicao, indiceSecao, 'secoesEncaminhamento')"
                  v-model="proposicao.roteiro.secoesEncaminhamento" />

                <Oradores
                  v-show="store.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)"
                  class="mt-2"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                  v-if="proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]
                        && proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO].length > 0"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]"
                  :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao 
                                    && proposicaoEmApresentacao.campoOrdemDia === 'andamento'"
                />

                <ItemProcedimental
                    :id="`votacaoNomi-${proposicao.codProposicao}`"
                    class="mt-4"
                    v-show="store.recuperarVisibilidade('votacaoNomi-' + proposicao.codProposicao)"
                    :cod-proposicao="proposicao.codProposicao"
                    :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                    v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                    :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                    :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_MERITO]"
                    @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                  TipoProcedimental.VOTACAO_NOMINAL, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('orientacaoBancada-' + proposicao.codProposicao)"
                    :id="`proposicao-bancada-${proposicao.codProposicao}`"
                    :ancora="`proposicao-bancada-${proposicao.codProposicao}`"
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

                <SecaoAvulsa
                  :estado-edicao="estadoSecoesOrdemDia.get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                  @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao,
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 'secoesBancada')"
                  @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao,
                                              indexProposicao, indiceSecao, 'secoesBancada')"
                  v-model="proposicao.roteiro.secoesBancada" />

                <SecaoDocumento
                    v-show="store.recuperarVisibilidade('votacao-' + proposicao.codProposicao)"
                    :id="`proposicao-votacao-${proposicao.codProposicao}`"
                    :ancora="`proposicao-votacao-${proposicao.codProposicao}`"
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
                    :estado-edicao="estadoSecoesOrdemDia
                      .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                    @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao, 
                                        indexProposicao, secao.uuid, secao.titulo, secao.valor, 
                                        'secoesVotacao')"
                    @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao, 
                                              indexProposicao, indiceSecao, 'secoesVotacao')"
                    v-model="proposicao.roteiro.secoesVotacao" />

                <ItemProcedimental
                  :id="`votacao-nominal-destaques-${proposicao.codProposicao}`"
                  class="mt-4"
                  :cod-proposicao="proposicao.codProposicao"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  v-if=" proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]"
                  :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                    TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"/>


                <Destaques
                  v-if="proposicao.procedimentais &&  proposicao.procedimentais[TipoProcedimental.DESTAQUE]"
                  :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                  v-model="proposicao.procedimentais[TipoProcedimental.DESTAQUE]"
                  :procedimental-em-apresentacao="procedimentalEmApresentacao"
                  :oradores="proposicao.roteiro.oradores[TipoListaOrador.DESTAQUES]"
                  @mudanca-item-procedimental="(campoValor) => emitirMudancaDestaque(indexSessao, indexSubsessao, indexProposicao,
                                    TipoProcedimental.DESTAQUE, campoValor.indexProcedimental, campoValor.campo, campoValor.valor)"
                  @blur="emit('blur')"
                />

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