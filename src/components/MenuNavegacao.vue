<script setup lang="ts">

import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import Roteiro from '@/views/roteiro/domain/roteiro';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {nextTick, watch} from 'vue';
import {useScrollToElement} from '@/composables/useScrollToElement';
import {IdsVisibilidade} from '@/core/IdsVisibilidade';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import LinkGroup from '@/components/LinkGroup.vue';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';

export interface MenuNavegacaoProps{
  campoEmApresentacao?: string | null,
  secaoRoteiroEmApresentacao?: string,
  roteiro: Roteiro
}

const props = defineProps<MenuNavegacaoProps>();

const {scrollToElement} = useScrollToElement();

watch(() => props.campoEmApresentacao, (novoValor) => {
  if(novoValor){
    scrollToElement("item-"+props.campoEmApresentacao, false);
  }
});


watch(() => props.secaoRoteiroEmApresentacao, async (novoValor) => {
  if(novoValor){
    await nextTick();
    scrollToElement(novoValor, false);
  }
});

const {enviarMensagemAvancarSlide} = useHandleApresentacao(props.roteiro);


</script>

<template>
  <ItemMenuNavegacao titulo="Abertura"
                     :id="roteiro.abertura.uuid"
                     :ancora="roteiro.abertura.uuid"
                     v-model="roteiro.abertura.isVisivel"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'abertura'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'abertura'})"/>

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAbertura"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
  ></ItemSecaoAvulsaNavegacao>

  <ItemMenuNavegacao titulo="Atas"
                     :id="roteiro.atas.uuid"
                     :ancora="roteiro.atas.uuid"
                     v-model="roteiro.atas.isVisivel"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'atas'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'atas'})"
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAtas"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
  ></ItemSecaoAvulsaNavegacao>

<!--  <ItemMenuNavegacao-->
<!--                     v-if="false"-->
<!--                     titulo="Expediente"-->
<!--                     :id="roteiro.expediente.uuid"-->
<!--                     :ancora="roteiro.expediente.uuid"-->
<!--                     v-model="roteiro.expediente.isVisivel"-->
<!--                     :enableCollapse="false"-->
<!--                     :is-apresentando="campoEmApresentacao === 'expediente'"-->
<!--                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'expediente'})"-->
<!--  />-->

<!--  <ItemMenuNavegacao -->
<!--                     v-if="false"-->
<!--                     titulo="Link Expediente"-->
<!--                     :id="roteiro.linkExpediente.uuid"-->
<!--                     :ancora="roteiro.linkExpediente.uuid"-->
<!--                     v-model="roteiro.linkExpediente.isVisivel"-->
<!--                     :enableCollapse="false"-->
<!--                     :is-apresentando="campoEmApresentacao === 'expediente'"-->
<!--                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'linkExpediente'})"-->
<!--  />-->

  <ItemMenuNavegacao
                     titulo="Breves Comunicações"
                     :id="roteiro.brevesComunicacoes.uuid"
                     :ancora="roteiro.brevesComunicacoes.uuid"
                     v-model="roteiro.brevesComunicacoes.isVisivel"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'brevesComunicacoes'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'brevesComunicacoes'})"
  />

  <ItemMenuNavegacao
                     titulo="Introdução à Ordem do Dia"
                     :id="roteiro.introducaoOrdemDia.uuid"
                     :ancora="roteiro.introducaoOrdemDia.uuid"
                     v-model="roteiro.introducaoOrdemDia.isVisivel"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'introducaoOrdemDia'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'introducaoOrdemDia'})"
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesLinkExpediente"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
  ></ItemSecaoAvulsaNavegacao>

  <div v-if="roteiro.ordemDia.length > 0">
    <div v-for="(sessao, indexSessao) in roteiro.ordemDia" :key="indexSessao">
      <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
        <div v-for="(proposicao, indexProposicao) in subsessao.proposicoes">
          <li class="nav-item sub-title flex-container" >
            <LinkGroup :enabledCollapse="true"
                       :abrir-collapse="secaoRoteiroEmApresentacao?.includes(proposicao.roteiro.uuid)">

              <template v-slot:link-pai>
                <VisibilidadeElemento :id="IdsVisibilidade.proposicao(proposicao.codProposicao)" v-model="proposicao.roteiro.isVisivel"/>

                <LinkMenuLateral
                                 :titulo="`${proposicao.tituloFormatado}`"
                                 :ancora="`anchor-${proposicao.roteiro.uuid}`"/>

              </template>


                <RoteiroProposicaoNavegacao :roteiroProposicao="proposicao.roteiro"
                                         :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
                                          @apresentar-secao-roteiro="payload => enviarMensagemAvancarSlide(payload)"
                />

            </LinkGroup>
          </li>
        </div>
      </div>
    </div>
  </div>

  <ItemMenuNavegacao titulo="Tipo de Finalização"
                     :id="roteiro.encerramento.uuid"
                     :ancora="roteiro.encerramento.uuid"
                     v-model="roteiro.encerramento.isVisivel"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'encerramento'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'encerramento'})"
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesEncerramento"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
    ></ItemSecaoAvulsaNavegacao>
</template>

<style scoped>

.flex-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-item.sub-title.flex-container {
  display: block;
}

.nav-item.sub-title.flex-container>ul {
  padding-left: 2em;
}



/* Blinking effect */
@keyframes blink {
  to {
    visibility: hidden;
  }
}
</style>