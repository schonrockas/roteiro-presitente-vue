<script setup lang="ts">
import {Sessao} from "@/models/roteiro";
import {onMounted, ref, watch} from "vue";
import CollapseWrapper from "@/components/CollapseWrapper.vue";
import SecaoDocumento from "@/components/SecaoDocumento.vue";

export interface OrdemDiaProps {
    sessoes: Sessao[],
    mensagemEdicao: string,
    estadoEdicao: Map<number, Map<string, boolean>>
  }

const props = defineProps<OrdemDiaProps>();

const sessaoEditavel = ref<Sessao[]>(props.sessoes);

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

const getIndexUnico = (indexSessao, indexSubsessao, indexProposicao) => {
  return indexSessao*100+indexSubsessao*10+indexProposicao;
}

</script>

<template>
  <div v-for="(sessao, indexSessao) in sessaoEditavel">
    <h5 >{{`${sessao.letra} - ${sessao.titulo}`}}</h5>
    <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
      <span class="text-danger"><Strong>{{subsessao.titulo}}</Strong></span>
      <CollapseWrapper v-for="(proposicao, indexProposicao) in subsessao.proposicoes"
                       :collapse-id="`collapse-${proposicao.codProposicao}`"
                       :label="proposicao.tituloFormatado">
        <template #conteudo>
          <div class="mt-2">
            <p>{{proposicao.subtituloFormatado}}</p>
            <p>{{proposicao.sinopse}}</p>

            <SecaoDocumento
                id="leituraParecer"
                titulo="Leitura do Parecer"
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('parecerDoRelator')"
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

            <SecaoDocumento
                id="discussao"
                titulo="Discussão"
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('discussao')"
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

            <SecaoDocumento
                id="replicaRelator"
                titulo="Réplica do Relator"
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('replica')"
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
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('anuncioVotacao')"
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

            <SecaoDocumento
                id="encaminhamento"
                titulo="Encaminhamento"
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('andamento')"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.andamento"
              @keyup="() => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'andamento', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao]
                          .proposicoes[indexProposicao]
                          .roteiro.andamento)" 
                @blur="emit('blur')"/>

            <SecaoDocumento
                id="bancada"
                titulo="Orientação de bancada"
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('bancada')"
                v-model="sessaoEditavel[indexSessao]
                .subsessao[indexSubsessao]
                .proposicoes[indexProposicao]
                .roteiro.bancada"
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
                :msg-edicao="mensagemEdicao"
                :em-edicao="estadoEdicao
                .get(getIndexUnico(indexSessao, indexSubsessao, indexProposicao))?.get('votacao')"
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
          </div>
        </template>
      </CollapseWrapper>
    </div>
  </div>
</template>

<style scoped>

</style>