<script setup lang="ts">
import {Sessao} from "@/models/roteiro";
import {onMounted, ref, watch} from "vue";
import CollapseWrapper from "@/components/CollapseWrapper.vue";
import SecaoDocumento from "@/components/SecaoDocumento.vue";

export interface OrdemDiaProps {
    sessoes: Sessao[]
  }

const props = defineProps<OrdemDiaProps>();

const sessaoEditavel = ref<Sessao[]>(props.sessoes);

watch(() => props.sessoes, (novoValor) => {
  sessaoEditavel.value = novoValor;
});

const emit = defineEmits(['mudancaOrdemDia']);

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
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.parecerDoRelator"
                @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'parecerDoRelator', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.parecerDoRelator)"/>

            <SecaoDocumento
                id="discussao"
                titulo="Discussão"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.discussao" 
              @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'discussao', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.discussao)"/>

            <SecaoDocumento
                id="replicaRelator"
                titulo="Réplica do Relator"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.replica"
              @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'replica', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.replica)"/>

            <SecaoDocumento
                id="anuncioVotacao"
                titulo="Anúncio da Votação"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.anuncioVotacao"
              @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'anuncioVotacao', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.anuncioVotacao)"/>

            <SecaoDocumento
                id="encaminhamento"
                titulo="Encaminhamento"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.andamento"
              @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'andamento', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.andamento)"/>

            <SecaoDocumento
                id="bancada"
                titulo="Orientação de bancada"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.bancada"
              @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'bancada', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.bancada)"/>

            <SecaoDocumento
                id="votacao"
                titulo="Votação"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.votacao"
              @keyup="(evt) => emitirModificacaoOrdemDia(indexSessao, indexSubsessao, 
                                  indexProposicao, 
                                  'votacao', sessaoEditavel[indexSessao]
                          .subsessao[indexSubsessao].proposicoes[indexProposicao].roteiro.votacao)"/>
          </div>
        </template>
      </CollapseWrapper>
    </div>
  </div>
</template>

<style scoped>

</style>