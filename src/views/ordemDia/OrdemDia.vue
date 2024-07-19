<script setup lang="ts">
import {Sessao} from "@/models/roteiro";
import {ref, watch} from "vue";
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
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.parecerDoRelator"/>

            <SecaoDocumento
                id="discussao"
                titulo="Discussão"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.discussao"/>

            <SecaoDocumento
                id="replicaRelator"
                titulo="Réplica do Relator"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.replica"/>

            <SecaoDocumento
                id="anuncioVotacao"
                titulo="Anúncio da Votação"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.anuncioVotacao"/>

            <SecaoDocumento
                id="encaminhamento"
                titulo="Encaminhamento"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.andamento"/>

            <SecaoDocumento
                id="bancada"
                titulo="Orientação de bancada"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.bancada"/>

            <SecaoDocumento
                id="votacao"
                titulo="Votação"
                v-model="sessaoEditavel[indexSessao].subsessao[indexSubsessao]
              .proposicoes[indexProposicao].roteiro.votacao"/>
          </div>
        </template>
      </CollapseWrapper>
    </div>
  </div>
  <p>{{sessaoEditavel}}</p>
</template>

<style scoped>

</style>