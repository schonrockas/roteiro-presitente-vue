<script setup lang="ts">

import LinkGroup from '@/components/LinkGroup.vue';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import Roteiro from '@/models/roteiro';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import ItemProcedimentaisNavegacao from './ItemProcedimentaisNavegacao.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import VisibilidadeElementoWrapper from '@/components/VisibilidadeElementoWrapper.vue';
import {ProposicaoEmApresentacao, useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {nextTick, watch} from 'vue';
import {useScrollToElement} from '@/composables/useScrollToElement';
import ItemProcedimentaisNavegacaoDestaque from './ItemProcedimentaisNavegacaoDestaque.vue';
import {TipoProcedimental} from '@/views/ordemDia/types/Procedimental';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';
import {PosSecaoAvulsaoProposicao} from '@/views/ordemDia/types/Proposicao';

export interface MenuNavegacaoProps{
  campoEmApresentacao?: string | null,
  secaoAvulsaEmApresentacao?: string,
  proposicaoEmApresentacao?: ProposicaoEmApresentacao,
  roteiro: Roteiro
}

const props = defineProps<MenuNavegacaoProps>();

const {scrollToElement} = useScrollToElement();

watch(() => props.campoEmApresentacao, (novoValor) => {
  if(novoValor){
    scrollToElement("item-"+props.campoEmApresentacao, false);
  }
});

watch(() => props.secaoAvulsaEmApresentacao, (novoValor) => {
  if(novoValor){
    scrollToElement("item-"+props.secaoAvulsaEmApresentacao, false);
  }
});

watch(() => props.proposicaoEmApresentacao, async (novoValor) => {
  if(novoValor){
    await nextTick();
    scrollToElement("item-" + novoValor.campoOrdemDia + "-"  + novoValor.codProposicao, false);
  }
});

const {enviarMensagemAvancarSlide, procedimentalEmApresentacao} = useHandleApresentacao(props.roteiro);


</script>

<template>
  <ItemMenuNavegacao titulo="Abertura"
                     id="abertura"
                     ancora="div-secao-abertura"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'abertura'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'abertura'})"/>

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAbertura"
    :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
  ></ItemSecaoAvulsaNavegacao>

  <ItemMenuNavegacao titulo="Atas"
                     id="atas"
                     ancora="div-secao-atas"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'atas'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'atas'})"
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAtas"
    :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
  ></ItemSecaoAvulsaNavegacao>

  <ItemMenuNavegacao
                     v-if="false"
                     titulo="Expediente"
                     id="expediente"
                     ancora="div-secao-expediente"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'expediente'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'expediente'})"
  />

  <ItemMenuNavegacao 
                     v-if="false"
                     titulo="Link Expediente"
                     id="linkExpediente"
                     ancora="div-secao-linkExpediente"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'expediente'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'linkExpediente'})"
  />

  <ItemMenuNavegacao
                     titulo="Breves Comunicações"
                     id="brevesComunicacoes"
                     ancora="brevesComunicacoes"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'brevesComunicacoes'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'brevesComunicacoes'})"
  />

  <ItemMenuNavegacao
                     titulo="Introdução à Ordem do Dia"
                     id="introducaoOrdemDia"
                     ancora="introducaoOrdemDia"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'introducaoOrdemDia'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'introducaoOrdemDia'})"
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesLinkExpediente"
    :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
    @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
  ></ItemSecaoAvulsaNavegacao>

  <div v-if="roteiro.ordemDia.length > 0">
    <div v-for="(sessao, indexSessao) in roteiro.ordemDia" :key="indexSessao">
      <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
        <div v-for="(proposicao, indexProposicao) in subsessao.proposicoes">

          <li class="nav-item sub-title flex-container" >
            <LinkGroup :enabledCollapse="true"
                       :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao">
              <template v-slot:link-pai>
                <VisibilidadeElementoWrapper :id="IdsVisibilidade.proposicao(proposicao.codProposicao)" />

                <LinkMenuLateral id=""
                                 @click=""
                                 :titulo="`${proposicao.tituloFormatado}`"
                                 :ancora="`div-proposicao-${proposicao.codProposicao}`"/>

              </template>

              <ul>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'ementa')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'ementa'"
                                   :enable-collapse="false" titulo="Ementa"
                                   :ancora="`proposicao-ementa-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'ementa'})"/>

      
                <ItemProcedimentaisNavegacao
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_RETIRADA_PAUTA]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-votacaoNominal-${proposicao.codProposicao}`"                          
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de VOTAÇÃO NOMINAL RETIRADA DE PAUTA`">
                    
                </ItemProcedimentaisNavegacao>

                <ItemProcedimentaisNavegacao
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.RETIRADA_PAUTA]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-retiradaPauta-${proposicao.codProposicao}`"
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de RETIRADA DE PAUTA`">
                </ItemProcedimentaisNavegacao>   
                
                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_EMENTA]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'parecerDoRelator')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'parecerDoRelator'"
                                   :enable-collapse="false" titulo="Parecer do Relator"
                                   :ancora="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'parecerDoRelator'})"/>

                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_PARECER_DO_RELATOR]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemProcedimentaisNavegacao
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_DISCUSSAO]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-nominalAdiamento-${proposicao.codProposicao}`"                          
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIAMENTO DE DISCUSSÃO`">
                    
                </ItemProcedimentaisNavegacao>

                <ItemProcedimentaisNavegacao
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_DISCUSSAO]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-adiamentoDiscussao-${proposicao.codProposicao}`"                          
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de ADIAMENTO DA DISCUSSÃO`">
                    
                </ItemProcedimentaisNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'discussao')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'discussao'"
                                   :enable-collapse="false" titulo="Discussão"
                                   :ancora="`proposicao-discussao-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'discussao'})"/>

                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCERRAMENTO_DISCUSSAO]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

<!--                TODO Só deve aparecer quando for comissão.-->

<!--                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'replica')"-->
<!--                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao-->
<!--                                   && proposicaoEmApresentacao.campoOrdemDia == 'replica'"-->
<!--                                   :enable-collapse="false" titulo="Réplica do Relator"-->
<!--                                   :ancora="`proposicao-replica-${proposicao.codProposicao}`"-->
<!--                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'replica'})"/>-->

                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_REPLICA]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'anuncioVotacao')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'anuncioVotacao'"
                                   :enable-collapse="false" titulo="Anúncio de Votação"
                                   :ancora="`proposicao-anuncioVotacao-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'anuncioVotacao'})"/>
                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ANUNCIO_VOTACAO]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemProcedimentaisNavegacao   
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL_ADIAMENTO_VOTACAO]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-adiVot-${proposicao.codProposicao}`"                          
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de VOTAÇÃO NOMINAL ADIANTAMENTO DE VOTAÇÃO`">
                  </ItemProcedimentaisNavegacao>

                <ItemProcedimentaisNavegacao
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.ADIAMENTO_VOTACAO]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-adiamentoVotacao-${proposicao.codProposicao}`"                          
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de ADIAMENTO DA VOTAÇÃO`">
                    
                </ItemProcedimentaisNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'andamento')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'andamento'"
                                   :enable-collapse="false" titulo="Encaminhamento"
                                   :ancora="`proposicao-andamento-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'andamento'})"/>

                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_ENCAMINHAMENTO]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemProcedimentaisNavegacao
                    :roteiroProcedimental="proposicao.roteiro.roteirosProcedimentais[TipoProcedimental.VOTACAO_NOMINAL]"
                    :enable-collapse="true"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :ancora="`procedimental-votacaoNomi-${proposicao.codProposicao}`"
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                    :titulo="`Requerimento de VOTAÇÃO NOMINAL`">
                    
                </ItemProcedimentaisNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'bancada')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'bancada'"
                                   :enable-collapse="false" titulo="Orientação de Bancada"
                                   :ancora="`proposicao-bancada-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'bancada'})"/>


                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_BANCADA]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'votacao')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'votacao'"
                                   :enable-collapse="false" titulo="Votação"
                                   :ancora="`proposicao-votacao-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'votacao'})"/>


                 <ItemProcedimentaisNavegacaoDestaque
                    v-if="proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.DESTAQUE]
                        && proposicao.procedimentais && proposicao.procedimentais[TipoProcedimental.DESTAQUE].length > 0"
                    :procedimentais="proposicao.procedimentais[TipoProcedimental.DESTAQUE]"
                    :procedimental-em-apresentacao="procedimentalEmApresentacao"
                    :enable-collapse="true"
                    :ancora="`destaque-${proposicao.codProposicao}`"                          
                    :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao"
                    @apresentar-secao="(payload) => enviarMensagemAvancarSlide({codProcedimental: payload.idProcedimental, campo: payload.campo})"
                 />

                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_VOTACAO]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemSecaoAvulsaNavegacao
                  :secoes-avulsas="proposicao.roteiro.secoesAvulsas[PosSecaoAvulsaoProposicao.SECOES_REDACAO_FINAL]"
                  :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                  @apresentar-secao="(uuid) => enviarMensagemAvancarSlide({codSecaoAvulsa: uuid})"
                ></ItemSecaoAvulsaNavegacao>

                <ItemMenuNavegacao :id="IdsVisibilidade.proposicao(proposicao.codProposicao, 'redacaoFinal')"
                                   :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                   && proposicaoEmApresentacao.campoOrdemDia == 'redacaoFinal'"
                                   :enable-collapse="false" titulo="Redação Final"
                                   :ancora="`proposicao-redacaoFinal-${proposicao.codProposicao}`"
                                   @apresentar-secao="() => enviarMensagemAvancarSlide({codProposicao: proposicao?.codProposicao, campo: 'redacaoFinal'})"/>

              </ul>
            </LinkGroup>
          </li>
        </div>
      </div>
    </div>
  </div>

  <ItemMenuNavegacao titulo="Tipo de Finalização"
                     id="andamento"
                     ancora="div-secao-encerramento"
                     :enableCollapse="false"
                     :is-apresentando="campoEmApresentacao === 'encerramento'"
                     @apresentar-secao="() => enviarMensagemAvancarSlide({campo: 'encerramento'})"
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesEncerramento"
    :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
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

.collapse.show {
  display: block;
}

.collapse.show {
  display: block;
}

.collapse {
  display: none;
}

.requerimentos-container {
  border: 2px solid #d7e9fc;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.requerimentos-container:hover{
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.presentation-status {
  display: flex;
  align-items: center;
  font-size: 16px;
}
.arrow-icon {
  display: inline-block;
  width: 0;
  height: 0;
  border-style: solid;
  margin-right: 5px;
  vertical-align: middle;
}

.arrow-icon.up {
  border-width: 0 5px 5px 5px;
  border-color: transparent transparent #000 transparent;
}

.arrow-icon.down {
  border-width: 5px 5px 0 5px;
  border-color: #000 transparent transparent transparent;
}

.btn-text {
  flex-grow: 1;
}

.dot-icon {
  color: red;
  margin-right: 8px;
  font-size: 10px;
  animation: blink 1s steps(2, start) 5;
}

.blinking-text {
  color: red;
  animation: blink 1s steps(2, start) 5;
}

.link-header {
  padding: 10px;
  text-transform: uppercase;
  color: white;
  border-radius: 5px;
}



/* Blinking effect */
@keyframes blink {
  to {
    visibility: hidden;
  }
}
</style>