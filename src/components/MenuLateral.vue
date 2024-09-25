<script setup lang="ts">
import {nextTick, ref, watch} from 'vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import VisibilidadeElementoWrapper from './VisibilidadeElementoWrapper.vue';
import LinkMenuLateral from './LinkMenuLateral.vue';
import LinkGroup from './LinkGroup.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {useScrollToElement} from '@/composables/useScrollToElement';

const store = useRoteiroStore();
const key = ref(0);

const {
      campoEmApresentacao , 
      secaoAvulsaEmApresentacao, 
      proposicaoEmApresentacao
} = useHandleApresentacao(store.roteiroEmEdicao);


watch(() => store.roteiroEmEdicao, () => {
  key.value += 1;
});

const {scrollToElement} = useScrollToElement();

watch(campoEmApresentacao, (novoValor) => {
  if(novoValor){
    scrollToElement("item-"+campoEmApresentacao.value, false);
  }
});

watch(secaoAvulsaEmApresentacao, (novoValor) => {
  if(novoValor){
    scrollToElement("item-"+secaoAvulsaEmApresentacao.value, false);
  }
});

watch(proposicaoEmApresentacao, async (novoValor) => {
  if(novoValor){
    await nextTick();
    scrollToElement("item-"+proposicaoEmApresentacao.value?.codProposicao+"-"+proposicaoEmApresentacao.value?.campoOrdemDia, false);
  }
});
</script>

<template>
  <div :key="key"></div>
  <div class="alc-layout">
    <div class="alc-layout__content">
      <div class="nav-scrollable-container">
        <ul class="nav flex-column">
          <li class="mt-3 text-center">
            <div class="col-sm title">
              <h5> ROTEIROS </h5>
            </div>
          </li>
          <li class="mt-3 text-center "></li>
          <li class="nav-item sub-title">
            <RouterLink to='/'>
              <button class="btn btn-link" id="botao-novo-roteiro"> Novo Roteiro </button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink to='/roteiros'>
              <button class="btn btn-link" id="botao-roteiros-salvos"> Roteiros Salvos</button>
            </RouterLink>
          </li>
          <li class="mt-3 text-center ">
            <hr>
          </li>

          <li v-if="store.roteiroEmEdicao.categoriaOrgao">

            <ItemMenuNavegacao titulo="Abertura"
                               id="abertura"
                               ancora="div-secao-abertura"
                               :enableCollapse="false"
                               :is-apresentando="campoEmApresentacao === 'abertura'" />

            <ItemSecaoAvulsaNavegacao
              :secoes-avulsas="store.roteiroEmEdicao.secoesAbertura"
              :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
            ></ItemSecaoAvulsaNavegacao>

            <ItemMenuNavegacao titulo="Atas"
                               id="atas"
                               ancora="div-secao-atas"
                               :enableCollapse="false"
                               :is-apresentando="campoEmApresentacao === 'atas'"
            />

            <ItemSecaoAvulsaNavegacao
              :secoes-avulsas="store.roteiroEmEdicao.secoesAtas"
              :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
            ></ItemSecaoAvulsaNavegacao>

            <ItemMenuNavegacao titulo="Expediente"
                               id="expediente"
                               ancora="div-secao-expediente"
                               :enableCollapse="false"
                               :is-apresentando="campoEmApresentacao === 'expediente'"
            />

            <ItemMenuNavegacao titulo="Link Expediente"
                               id="linkExpediente"
                               ancora="div-secao-linkExpediente"
                               :enableCollapse="false"
                               :is-apresentando="campoEmApresentacao === 'expediente'"
            />

            <ItemSecaoAvulsaNavegacao
              :secoes-avulsas="store.roteiroEmEdicao.secoesLinkExpediente"
              :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
            ></ItemSecaoAvulsaNavegacao>

            <div v-if="store.roteiroEmEdicao.ordemDia.length > 0">
              <div v-for="(sessao, indexSessao) in store.roteiroEmEdicao.ordemDia" :key="indexSessao">
                <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
                  <div v-for="(proposicao, indexProposicao) in subsessao.proposicoes">

                    <li class="nav-item sub-title flex-container">
                      <LinkGroup :enabledCollapse="true"
                                 :abrir-collapse="proposicaoEmApresentacao?.codProposicao === proposicao.codProposicao">
                        <template v-slot:link-pai>
                          <VisibilidadeElementoWrapper :id="`proposicao-${proposicao.codProposicao}`" />
                          <LinkMenuLateral id=""
                                           :titulo="`${proposicao.tituloFormatado}`"
                                           :ancora="`div-proposicao-${proposicao.codProposicao}`"
                                           />
                        </template>

                        <ul>
                          <li :id="`item-${proposicao?.codProposicao}-parecerDoRelator`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'parecerDoRelator'}">
                              <VisibilidadeElementoWrapper :id="`parecerDoRelator-${proposicao.codProposicao}`" />
                              <LinkMenuLateral id="" :titulo="`Parecer do Relator`"
                                :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                                && proposicaoEmApresentacao.campoOrdemDia == 'parecerDoRelator'"
                                :ancora="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesParecerDoRelator"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>

                          <li :id="`item-${proposicao?.codProposicao}-discussao`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'discussao'}">
                            <VisibilidadeElementoWrapper :id="`discussao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Discussão`"
                              :ancora="`proposicao-discussao-${proposicao.codProposicao}`"
                              :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                && proposicaoEmApresentacao.campoOrdemDia == 'discussao'"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesEncerramentoDiscussao"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>

                          <li :id="`item-${proposicao?.codProposicao}-replica`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'replica'}">
                            <VisibilidadeElementoWrapper :id="`replica-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Réplica do Relator`"
                                             :ancora="`proposicao-replica-${proposicao.codProposicao}`"
                                             :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                                              && proposicaoEmApresentacao.campoOrdemDia == 'replica'"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesReplica"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>

                          <li :id="`item-${proposicao?.codProposicao}-anuncioVotacao`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'anuncioVotacao'}">
                            <VisibilidadeElementoWrapper :id="`anuncioVotacao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Anúncio de Votação`"
                              :ancora="`proposicao-anuncioVotacao-${proposicao.codProposicao}`"
                              :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                              && proposicaoEmApresentacao.campoOrdemDia == 'anuncioVotacao'"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesAnuncioVotacao"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>

                          <li :id="`item-${proposicao?.codProposicao}-andamento`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'andamento'}">
                            <VisibilidadeElementoWrapper :id="`encaminhamento-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Encaminhamento`"
                              :ancora="`proposicao-andamento-${proposicao.codProposicao}`"
                              :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                              && proposicaoEmApresentacao.campoOrdemDia == 'andamento'"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesEncaminhamento"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>



                          <li :id="`item-${proposicao?.codProposicao}-bancada`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'bancada'}">
                            <VisibilidadeElementoWrapper :id="`bancada-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Orientação de Bancada`"
                              :ancora="`proposicao-bancada-${proposicao.codProposicao}`"
                              :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                && proposicaoEmApresentacao.campoOrdemDia == 'bancada'"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesBancada"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>

                          <li :id="`item-${proposicao?.codProposicao}-votacao`"
                              class="nav-item sub-title flex-container requerimentos-container"
                              :class="{'screen-sharing-div' :proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                      && proposicaoEmApresentacao.campoOrdemDia == 'votacao'}">
                            <VisibilidadeElementoWrapper :id="`votacao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Votação`"
                              :ancora="`proposicao-votacao-${proposicao.codProposicao}`"
                              :is-apresentando="proposicaoEmApresentacao?.codProposicao == proposicao.codProposicao
                                && proposicaoEmApresentacao.campoOrdemDia == 'votacao'"/>
                          </li>

                          <ItemSecaoAvulsaNavegacao
                            :secoes-avulsas="proposicao.roteiro.secoesVotacao"
                            :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
                          ></ItemSecaoAvulsaNavegacao>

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
            />

            <ItemSecaoAvulsaNavegacao
              :secoes-avulsas="store.roteiroEmEdicao.secoesEncerramento"
              :cod-secao-em-apresentacao="secaoAvulsaEmApresentacao"
            ></ItemSecaoAvulsaNavegacao>

          </li>
        </ul>
      </div>
    </div>
  </div>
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

.card-header button {
  font-style: none;
  color: black;
  font-weight: bold;
}

.title {
  background-color: #5f874f;
  padding: 10px;
  text-transform: uppercase;
  color: white;
}

.sub-title {
  text-align: left;
  margin-top: 2% !important;
  margin-bottom: 2% !important;
}

.link-header {
  padding: 10px;
  text-transform: uppercase;
  color: white;
  border-radius: 5px;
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

.nav-scrollable-container {
  padding-bottom: 100px;
}
.presentation-status {
  display: flex;
  align-items: center;
  font-size: 16px;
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

/* Blinking effect */
@keyframes blink {
  to {
    visibility: hidden;
  }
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

ul {
  padding-left: 1rem;
}

</style>