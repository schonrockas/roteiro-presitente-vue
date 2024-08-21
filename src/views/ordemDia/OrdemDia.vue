<script setup lang="ts">
import {Sessao, TipoProcedimental} from "@/models/roteiro";
import {ref, watch} from "vue";
import CollapseWrapper from "@/components/CollapseWrapper.vue";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import IndexingUtils from "@/utils/indexing";
import ItemProcedimental from "./ItemProcedimental.vue";
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { SelectOption } from "@/components/AutocompleteAsync.vue";
import { BButton, BCol, BRow } from "bootstrap-vue-next";

const store = useRoteiroStore();

export type dadosEdicao = {
  emEdicao: boolean,
  msgEdicao: string
}

export interface OrdemDiaProps {
    sessoes: Sessao[],
    mensagemEdicao: string,
    estadoEdicao: Map<number, Map<string, dadosEdicao>>,
    processandoOrdemDia: boolean
  }

const props = defineProps<OrdemDiaProps>();

const sessaoEditavel = ref<Sessao[]>(props.sessoes);
const proposicaoRascunho = ref<SelectOption>();
const exibirSelectProposicao = ref(false);

watch(() => props.sessoes, (novoValor) => {
  sessaoEditavel.value = novoValor;
});

const emit = defineEmits(['mudancaOrdemDia', 'blur']);

const emitirModificacaoOrdemDia = (indexSessao, indexSubsessao, indexProposicao, nomeCampo, valor) => {
    emit('mudancaOrdemDia', {
      'indexSessao': indexSessao,
      'indexSubsessao': indexSubsessao,
      'indexProposicao': indexProposicao,
      [nomeCampo] : valor
    })
}

</script>

<template>
  <div class="card mt-4 p-2">
    <div class="d-flex justify-content-between align-items-center">
      <h5 class="card-title">Ordem do Dia</h5>
      <BButton variant="success" @click="() => exibirSelectProposicao = !exibirSelectProposicao">
        <font-awesome-icon v-if="exibirSelectProposicao" icon="fa-minus" />
        <font-awesome-icon v-else icon="fa-plus" />
      </BButton>
    </div>
    <hr class="mt-2 mb-3">   
    <BSpinner  v-if="processandoOrdemDia" variant="success"/>
    <div v-else class="card-body">
      <div v-if="sessoes.length == 0">
          <span>Não foram encontrados itens para a reunião selecionada.</span>
      </div>
      <div v-else>
        <div v-if="exibirSelectProposicao" class="row">
          <div class="col-11">
            <AutocompleteAsync id="plenario-reuniao" 
                              api-url="/v1/ordemDia/proposicoes.select" 
                              v-model="proposicaoRascunho"
                              class="mb-4" />
          </div>
          <div class="col-1">
            <BButton variant="success">Salvar</BButton>
          </div>
        </div>
      <div v-for="(sessao, indexSessao) in sessaoEditavel">
        <h5 >{{`${sessao.letra} - ${sessao.titulo}`}}</h5>
        <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
          <span class="text-danger"><Strong>{{subsessao.titulo}}</Strong></span>
          <CollapseWrapper v-for="(proposicao, indexProposicao) in subsessao.proposicoes"
                          :collapse-id="`collapse-${proposicao.codProposicao}`"
                          :label="proposicao.tituloFormatado" :id="`div-proposicao-${proposicao.codProposicao}`">
            <template #conteudo>
              <div class="mt-2" v-if="store.recuperarVisibilidade('proposicao-' + proposicao.codProposicao)">
                <p>{{proposicao.subtituloFormatado}}</p>
                <p>{{proposicao.sinopse}}</p>

                <ItemProcedimental 
                  v-if="sessaoEditavel[indexSessao]
                        .subsessao[indexSubsessao]
                        .proposicoes[indexProposicao].procedimentais 
                      && sessaoEditavel[indexSessao]
                        .subsessao[indexSubsessao]
                        .proposicoes[indexProposicao]
                        .procedimentais[TipoProcedimental.RETIRADA_PAUTA]" 
                      v-model="sessaoEditavel[indexSessao]
                        .subsessao[indexSubsessao]
                        .proposicoes[indexProposicao]
                        .procedimentais[TipoProcedimental.RETIRADA_PAUTA]" 
                    @blur="emit('blur')"/>
                    
                <SecaoDocumento
                    :id="`parecerDoRelator-${proposicao.codProposicao}`"
                    titulo="Leitura do Parecer"
                    :msg-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .roteiro.parecerDoRelator"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'parecerDoRelator', sessaoEditavel[indexSessao]
                              .subsessao[indexSubsessao]
                              .proposicoes[indexProposicao]
                              .roteiro.parecerDoRelator)"
                    @blur="emit('blur')"/>

                <ItemProcedimental 
                  class="mt-4"
                  v-if="sessaoEditavel[indexSessao]
                        .subsessao[indexSubsessao]
                        .proposicoes[indexProposicao].procedimentais 
                      && sessaoEditavel[indexSessao]
                        .subsessao[indexSubsessao]
                        .proposicoes[indexProposicao]
                        .procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]" 
                      v-model="sessaoEditavel[indexSessao]
                        .subsessao[indexSubsessao]
                        .proposicoes[indexProposicao]
                        .procedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]" 
                    @blur="emit('blur')"/>

              
                <SecaoDocumento
                    id="discussao"
                    titulo="Discussão"
                    :msg-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .roteiro.discussao" 
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'discussao', sessaoEditavel[indexSessao]
                              .subsessao[indexSubsessao]
                              .proposicoes[indexProposicao]
                              .roteiro.discussao)"
                  @blur="emit('blur')" />


                  <ItemProcedimental
                      class="mt-4" 
                      v-if="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao].procedimentais 
                          && sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]" 
                          v-model="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.ENCERRAMENTO_DISCUSSAO]" 
                    @blur="emit('blur')" />

                <SecaoDocumento
                    id="replicaRelator"
                    titulo="Réplica do Relator"
                    :msg-edicao="estadoEdicao
                                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao]
                          .proposicoes[indexProposicao]
                          .roteiro.replica"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'replica', sessaoEditavel[indexSessao]
                              .subsessao[indexSubsessao]
                              .proposicoes[indexProposicao]
                              .roteiro.replica)"
                              @blur="emit('blur')"/>

                <SecaoDocumento
                    id="anuncioVotacao"
                    titulo="Anúncio da Votação"
                    :msg-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao]
                          .proposicoes[indexProposicao]
                          .roteiro.anuncioVotacao"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'anuncioVotacao', sessaoEditavel[indexSessao]
                              .subsessao[indexSubsessao]
                              .proposicoes[indexProposicao]
                              .roteiro.anuncioVotacao)" 
                    @blur="emit('blur')"/>

                  <ItemProcedimental
                      class="mt-4" 
                      v-if="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao].procedimentais 
                          && sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]" 
                          v-model="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]" 
                  @blur="emit('blur')" />

                <SecaoDocumento
                    id="encaminhamento"
                    titulo="Encaminhamento"
                    :msg-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
                  .proposicoes[indexProposicao].roteiro.andamento"
                  @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'andamento', sessaoEditavel[indexSessao]
                              .subsessao[indexSubsessao]
                              .proposicoes[indexProposicao]
                              .roteiro.andamento)" 
                    @blur="emit('blur')"/>

                  <ItemProcedimental
                      class="mt-4" 
                      v-if="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao].procedimentais 
                          && sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.VOTACAO_NOMINAL]" 
                          v-model="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.VOTACAO_NOMINAL]" 
                    @blur="emit('blur')"/>

                <SecaoDocumento
                    id="bancada"
                    titulo="Orientação de bancada"
                    :msg-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao]
                    .subsessao[indexSubsessao]
                    .proposicoes[indexProposicao].roteiro.bancada"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'bancada', sessaoEditavel[indexSessao]
                              .subsessao[indexSubsessao]
                              .proposicoes[indexProposicao]
                              .roteiro.bancada)"
                    @blur="emit('blur')" />

                <SecaoDocumento
                    id="votacao"
                    titulo="Votação"
                    :msg-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')?.msgEdicao"
                    :em-edicao="estadoEdicao
                    .get(IndexingUtils.calcularIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')?.emEdicao"
                    v-model="sessaoEditavel[indexSessao]
                      .subsessao[indexSubsessao]
                      .proposicoes[indexProposicao]
                      .roteiro.votacao"
                    @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                      indexProposicao, 
                                      'votacao', sessaoEditavel[indexSessao]
                                        .subsessao[indexSubsessao]
                                        .proposicoes[indexProposicao]
                                        .roteiro.votacao)"
                      @blur="emit('blur')"/>

                <ItemProcedimental
                      class="mt-4" 
                      v-if="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao].procedimentais 
                          && sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.DESTAQUE]" 
                          v-model="sessaoEditavel[indexSessao]
                            .subsessao[indexSubsessao]
                            .proposicoes[indexProposicao]
                            .procedimentais[TipoProcedimental.DESTAQUE]" 
                    @blur="emit('blur')"/>      

              </div>
              
            </template>
          </CollapseWrapper>
        </div>
       </div>
      </div>
    </div>
</div>
</template>

<style scoped>

</style>