<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import ItemProcedimental from './ItemProcedimental.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import AutocompleteAsync, {SelectOption} from '@/components/AutocompleteAsync.vue';
import {BButton, BSpinner, useModalController} from 'bootstrap-vue-next';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import Oradores from '../orador/Oradores.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import Destaques from '@/views/ordemDia/Destaques.vue';
import {useRoteiroEdicaoWs} from '@/composables/useRoteiroEdicaoWs';
import {useRoute} from 'vue-router';
import {TextoPadrao} from '@/models/textoPadraoEnum';
import RoteiroProposicaoForm, {
  EditProposicaoMsg,
  EditSecaoAvulsaMsg,
  RemovSecaoAvulsaMsg,
} from '@/views/ordemDia/RoteiroProposicaoForm.vue';

import {PosSecaoAvulsaoProposicao, Proposicao, RoteiroProposicao} from '@/views/ordemDia/types/Proposicao';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {TipoListaOrador} from '@/views/orador/types/Orador';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';
import IndexingUtils from '@/utils/indexing';
import SecaoAvulsa from '@/components/SecaoAvulsa.vue';
import TiposModelosSelect from '@/views/modelos/TiposModelosSelect.vue';
import {useCustomToast} from '@/utils/messageToast';

const store = useRoteiroStore();
const sessionId = ref('');

const msg = useCustomToast();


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
      tipoSecaoAvulsa:PosSecaoAvulsaoProposicao) => {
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
      indexProposicao:number, indexSecao:number, tipoSecaoAvulsa:PosSecaoAvulsaoProposicao) => {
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
      }).catch(error => {
        msg.showError(tratarErroPadrao(error));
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

const tipoProposicaoSelecionada = ref<SelectOption | null>(null);
const {confirm, hide} = useModalController();

const aplicarModeloRoteiro = async (proposicao: Proposicao) => {
  try {
    const confirmarAplicacao = await confirm?.({props: {title: 'Aplicar Modelo ao Roteiro',
                                                   body: `Tem certeza que deseja aplicar o modelo selecionado à proposição ${proposicao.nomeProposicao}?
                                                   ATENÇÃO: Esta ação irá substituir o conteúdo atual do roteiro.`}});
    if(confirmarAplicacao){
      procesando.value = true;
      const {data} = await axios.post<RoteiroProposicao>(`/v1/modelo/orgao/180/proposicao/${proposicao.codProposicao}/tipoProposicao/${tipoProposicaoSelecionada.value}`);
      const modeloRoteiro = data;
      modeloRoteiro.roteirosProcedimentais = proposicao.roteiro.roteirosProcedimentais;
      modeloRoteiro.oradores = proposicao.roteiro.oradores;
      proposicao.roteiro = modeloRoteiro;
      msg.showSuccess("Modelo aplicado com sucesso.");
    }
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    procesando.value = false;
    tipoProposicaoSelecionada.value = null;
    hide();
  }
}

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
              v-if="sessoes.length > 0"
              id="introducaoOrdemDia"
              v-show="store.recuperarVisibilidade('introducaoOrdemDia')"
              key="introducaoOrdemDia"
              ancora="introducaoOrdemDia"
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
          
          <span class="text-danger"><strong>{{subsessao.titulo}}</strong> </span>
          
          <CollapseWrapper v-for="(proposicao, indexProposicao) in subsessao.proposicoes"
                          :collapse-id="`proposicao-${proposicao.codProposicao}`"
                          :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                          v-model="store.visibilidadeColapsos[proposicao.codProposicao]"
                          :label="proposicao.tituloFormatado" 
                          :id="`div-proposicao-${proposicao.codProposicao}`"
                          :isRascunho="sessao.letra === 'X'"
                          :indexSessao = indexSessao
                          :indexSubsessao = indexSubsessao
                          :indexProposicao = indexProposicao
                          v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao))">
                          
            <template #conteudo>
              <div class="mt-2">               
              </div>
              <div class="d-flex justify-content-start mt-4">
                
                <button class="btn btn-success btn-sm d-flex align-items-center position-relative"
                        title="Aplicar Modelo">
                  <font-awesome-icon icon="fa-plus" class="me-2" />
                  <div class="slide-text">
                    <div class="row">
                      <div class="col-2"> Aplicar Modelo:</div>

                      <TiposModelosSelect
                        class="col-10"
                        v-model="tipoProposicaoSelecionada"
                        @change="() => aplicarModeloRoteiro(proposicao)"/>
                    </div>

                  </div>                  
                </button>
                
              </div>
              
              <div class="mt-2">
                <p>{{proposicao.subTitulo}}</p>
                    <RoteiroProposicaoForm
                      v-model="sessoes[indexSessao].subsessao[indexSubsessao].proposicoes[indexProposicao]"
                      :index-proposicao="indexProposicao"
                      :index-subsessao="indexSubsessao"
                      :index-sessao="indexSessao"
                      :proposicao-em-apresentacao="proposicaoEmApresentacao"
                      @editando="(editProposicao: EditProposicaoMsg) => emitirModificacaoOrdemDia(indexSessao,
                                  indexSubsessao, indexProposicao, editProposicao.nomeCampo, editProposicao.valorCampo)"
                      @editSecaoAvulsa = "(editSecaoAvulsa: EditSecaoAvulsaMsg) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao,
                                          indexProposicao, editSecaoAvulsa.uuid, editSecaoAvulsa.titulo,
                                          editSecaoAvulsa.valor, editSecaoAvulsa.tipoSecao)"
                      @removeSecaoAvulsa="(removSecaoAvulsa: RemovSecaoAvulsaMsg) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao,
                                          indexProposicao, removSecaoAvulsa.indiceSecao,
                                          removSecaoAvulsa.tipoSecao)"
                      @blur="emit('blur')">

                      <template #procedimental-retirada-pauta>
                        <ItemProcedimental
                          :id="`votacao-nominal-retirada-pauta-${proposicao.codProposicao}`"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                          :discussao="TextoPadrao.ItemProcedimentalVotacaoNominal
                            .replace('{numeroProjeto}', proposicao.nomeProposicao || 'Nome do Projeto Indisponível')
                            .replace('{nomeAutor}', proposicao.nomeAutor || 'Autor Indisponível')"
                          :cod-proposicao="proposicao.codProposicao"                         
                          v-if="proposicao.procedimentais
                                 && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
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
                          :discussao="TextoPadrao.RetiradaPauta
                          .replace('{numeroProjeto}', proposicao.nomeProposicao || 'Nome do Projeto Indisponível')
                          .replace('{nomeAutor}', proposicao.nomeAutor)"
                          v-if="proposicao.procedimentais
                                && proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                          :procedimentais="proposicao.procedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                          v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                          :procedimental-em-apresentacao="procedimentalEmApresentacao"
                          :oradores="proposicao.roteiro.oradores[TipoListaOrador.RETIRADA_PAUTA]"
                          @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                               TipoProcedimental.RETIRADA_PAUTA, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                          @blur="emit('blur')"/>
                      </template>

                      <template #procedimental-adiamento-discussao>
                        <ItemProcedimental
                          :id="`votacao-nominal-adiamento-discussao-${proposicao.codProposicao}`"
                          :cod-proposicao="proposicao.codProposicao"                  
                          :discussao="TextoPadrao.NominalAdiantamentoDiscussao.replace('{nomeAutor}', proposicao.nomeAutor)"      
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                          v-if="proposicao.procedimentais
                                && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                          :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                          v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                          :procedimental-em-apresentacao="procedimentalEmApresentacao"
                          :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                          @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                                TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                          @blur="emit('blur')"/>

                        <ItemProcedimental
                          :id="`adiamento-${proposicao.codProposicao}`"                          
                          :discussao="TextoPadrao.AdiamentoDiscussao
                            .replace('{numeroProjeto}', proposicao.nomeProposicao || 'Nome do Projeto Indisponível')
                            .replace('{numeroSessao}', ' ')
                            .replace('{nomeAutor}', proposicao.nomeAutor)"                           
                          :cod-proposicao="proposicao.codProposicao"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                          v-if="proposicao.procedimentais
                                && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                          :procedimentais="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                          :procedimental-em-apresentacao="procedimentalEmApresentacao"
                          v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                          :oradores="proposicao.roteiro.oradores[TipoListaOrador.ADIAMENTO_DISCUSSAO]"
                          @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                                TipoProcedimental.ADIAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                          @blur="emit('blur')"/>
                      </template>

                      <template #oradores-discussao>
                        <Oradores
                          v-show="store.recuperarVisibilidade(IdsVisibilidade.proposicao(proposicao.codProposicao, 'discussao'))"
                          class="mt-2"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                          v-if="proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]
                                && proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO].length > 0"
                          :oradores="proposicao.roteiro.oradores[TipoListaOrador.DISCUSSAO]"
                          :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                           && proposicaoEmApresentacao.campoOrdemDia === 'discussao'"
                        />
                      </template>

                      <template #procedimental-encerramento-discussao>
                        <ItemProcedimental
                          :id="`votacao-nominal-encerramento-${proposicao.codProposicao}`"
                          class="mt-4"
                          :cod-proposicao="proposicao.codProposicao"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                          v-if="proposicao.procedimentais
                                && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ENCERRAMENTO_DISCUSSAO]"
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
                            v-if="proposicao.procedimentais
                                  && proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]"
                            :procedimentais="proposicao.procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]"
                            :procedimental-em-apresentacao="procedimentalEmApresentacao"
                            v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]"
                            :oradores="proposicao.roteiro.oradores[TipoListaOrador.ENCERRAMENTO_DISCUSSAO]"
                            @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                              TipoProcedimental.ENCERRAMENTO_DISCUSSAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                            @blur="emit('blur')" />
                      </template>

                      <template #procedimental-adiamento-votacao>
                        <ItemProcedimental
                          :id="`votacao-nominal-adiamento-votacao-${proposicao.codProposicao}`"
                          class="mt-4"
                          :discussao="TextoPadrao.NominalAdiantamentoVotacao.replace('{nomeAutor}', proposicao.nomeAutor)"
                          :cod-proposicao="proposicao.codProposicao"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                          v-if="proposicao.procedimentais
                                && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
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
                            :discussao="TextoPadrao.AdiamentoVotacao.replace('{nomeAutor}', proposicao.nomeAutor) 
                            .replace('{numeroProjeto}', proposicao.nomeProposicao || 'Nome do Projeto Indisponível')
                            .replace('{numeroSessao}', ' ')"
                            v-show="store.recuperarVisibilidade('adiamentoVotacao-' + proposicao.codProposicao)"
                            :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                            v-if="proposicao.procedimentais
                                  && proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                            :procedimentais="proposicao.procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                            :procedimental-em-apresentacao="procedimentalEmApresentacao"
                            v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                            :oradores="proposicao.roteiro.oradores[TipoListaOrador.ADIAMENTO_VOTACAO]"
                            @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                              TipoProcedimental.ADIAMENTO_VOTACAO, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                            @blur="emit('blur')" />
                      </template>

                      <template #oradores-encaminhamento>
                        <Oradores
                          v-show="store.recuperarVisibilidade('encaminhamento-' + proposicao.codProposicao)"
                          class="mt-2"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente"
                          v-if="proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]
                                && proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO].length > 0"
                          :oradores="proposicao.roteiro.oradores[TipoListaOrador.ENCAMINHAMENTO]"
                          :is-apresentando="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao
                                            && proposicaoEmApresentacao.campoOrdemDia === 'andamento'" />
                      </template>

                      <template #procedimental-votacao-nominal>
                        <ItemProcedimental
                            :id="`votacaoNomi-${proposicao.codProposicao}`"
                            class="mt-4"
                            v-show="store.recuperarVisibilidade('votacaoNomi-' + proposicao.codProposicao)"
                            :cod-proposicao="proposicao.codProposicao"
                            :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                            v-if="proposicao.procedimentais
                                  && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                            :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                            :procedimental-em-apresentacao="procedimentalEmApresentacao"
                            v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                            :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_MERITO]"
                            @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                          TipoProcedimental.VOTACAO_NOMINAL, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                          @blur="emit('blur')"/>
                      </template>

                      <template #procedimental-votacao-nominal-destaques>
                        <ItemProcedimental
                          :id="`votacao-nominal-destaques-${proposicao.codProposicao}`"
                          class="mt-4"
                          :cod-proposicao="proposicao.codProposicao"
                          :cod-roteiro="store.roteiroEmEdicao.codRoteiroPresidente || 1"
                          v-if="proposicao.procedimentais
                                 && proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]"
                          :procedimentais="proposicao.procedimentais[TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]"
                          :procedimental-em-apresentacao="procedimentalEmApresentacao"
                          v-model="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE]"
                          :oradores="proposicao.roteiro.oradores[TipoListaOrador.VOTACAO_NOMINAL_DESTAQUE]"
                          @mudanca-item-procedimental="(campoValor) => emitirMudancaProcedimental(indexSessao, indexSubsessao, indexProposicao,
                                            TipoProcedimental.VOTACAO_NOMINAL_DESTAQUE, campoValor.codRoteiroProcedimental, campoValor.campo, campoValor.valor)"
                          @blur="emit('blur')"/>
                      </template>

                      <template #procedimental-destaques>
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
                        <SecaoAvulsa
                          v-if="proposicao.procedimentais &&  proposicao.procedimentais[TipoProcedimental.DESTAQUE]"
                          :estado-edicao="estadoSecoesOrdemDia
                            .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))"
                          @keyup="(secao) => emitirMudancaSecaoAvulsa(indexSessao, indexSubsessao,
                                          indexProposicao, secao.uuid, secao.titulo,
                                          secao.valor, PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL)"
                          @remove="(indiceSecao) => emitirExclusaoSecaoAvulsa(indexSessao, indexSubsessao,
                                          indexProposicao, indiceSecao,
                                          PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL)"
                          v-model="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL]" />
                      </template>
                    </RoteiroProposicaoForm>
              </div>
              
            </template>
           
            
          </CollapseWrapper>
          
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.btn .slide-text {
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  transition: max-width 0.5s ease, opacity 0.5s ease;
  opacity: 0;
}

.btn:hover .slide-text {
  max-width: 200px;
  opacity: 1;
}

.position-relative {
  position: relative;
}
</style>