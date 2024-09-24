<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import VisibilidadeElementoWrapper from './VisibilidadeElementoWrapper.vue';
import LinkMenuLateral from './LinkMenuLateral.vue';
import LinkGroup from './LinkGroup.vue';
import { useHandleApresentacao } from '@/composables/useHandleApresentacao';
// import { useHandleApresentacao } from '@/composables/useHandleApresentacao';

const store = useRoteiroStore();
const key = ref(0);

const {
      campoEmApresentacao , 
      secaoAvulsaEmApresentacao, 
      proposicaoEmApresentacao
} = useHandleApresentacao(store.roteiroEmEdicao);

// const {isApresentando} = useHandleApresentacao(store.roteiroEmEdicao);

watch(() => store.roteiroEmEdicao, () => {
  key.value += 1;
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

          <div v-if="store.roteiroEmEdicao.categoriaOrgao">
            <li class="nav-item sub-title flex-container">
                <LinkGroup :enabledCollapse="false" :is-apresentando="campoEmApresentacao === 'abertura'">
                    <VisibilidadeElementoWrapper id="abertura"  titulo="Abertura" :is-apresentando="campoEmApresentacao === 'abertura'"/>
                    <LinkMenuLateral id="botao-link-abertura"  titulo="Abertura"  ancora="div-sessao-abertura" :is-apresentando="campoEmApresentacao === 'abertura'"/>
                </LinkGroup>
            </li>
            <div v-if="store.roteiroEmEdicao.secoesAbertura && store.roteiroEmEdicao.secoesAbertura.length > 0">
                <div v-for="(secao, indexSecao) in store.roteiroEmEdicao.secoesAbertura" :key="indexSecao">
                  <li class="nav-item sub-title flex-container">
                    <div :class="['d-flex justify-content-between align-items-center', secaoAvulsaEmApresentacao === secao.uuid ? 'screen-sharing-div' : 'secao-avulsa-container']">
                      <div>
                        <VisibilidadeElementoWrapper :id="`${secao.uuid}`" :is-apresentando="secaoAvulsaEmApresentacao === secao.uuid" />
                        <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" :is-apresentando="secaoAvulsaEmApresentacao === secao.uuid" />
                      </div>
                      <small class="secao-avulsa-label">(Seção Avulsa)</small>
                    </div>
                  </li>
                </div>
            </div>
            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false" :is-apresentando="campoEmApresentacao === 'atas'">
                <VisibilidadeElementoWrapper id="atas" titulo="Atas" />
                <LinkMenuLateral id="botao-link-atas" titulo="Atas" 
                ancora="div-secao-atas" />
              </LinkGroup>
            </li>
            <div v-if="store.roteiroEmEdicao.secoesAtas && store.roteiroEmEdicao.secoesAtas.length > 0">
                <div v-for="(secao, indexSecao) in store.roteiroEmEdicao.secoesAtas" :key="indexSecao">
                  <li class="nav-item sub-title flex-container">
                    <div :class="['d-flex justify-content-between align-items-center', secaoAvulsaEmApresentacao === secao.uuid ? 'screen-sharing-div' : 'secao-avulsa-container']">
                      <div>
                        <VisibilidadeElementoWrapper :id="`${secao.uuid}`" :is-apresentando="secaoAvulsaEmApresentacao === secao.uuid" />
                        <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" :is-apresentando="secaoAvulsaEmApresentacao === secao.uuid" />
                      </div>
                      <small class="secao-avulsa-label">(Seção Avulsa)</small>
                    </div>
                  </li>
                </div>
            </div>
            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false" :is-apresentando="campoEmApresentacao === 'expediente'">
                <VisibilidadeElementoWrapper id="expediente" titulo="Expediente" />
                <LinkMenuLateral id="botao-link-expediente" titulo="Expediente" 
                  ancora="div-secao-expediente" />
              </LinkGroup>
            </li>
            <div v-if="store.roteiroEmEdicao.secoesLinkExpediente && store.roteiroEmEdicao.secoesLinkExpediente.length > 0">
                <div v-for="(secao, indexSecao) in store.roteiroEmEdicao.secoesLinkExpediente" :key="indexSecao">
                    <li class="nav-item sub-title flex-container">
                      <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                        <div>
                          <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                          <LinkMenuLateral id="" :titulo="`${secao.titulo}`" 
                          :ancora="`${secao.uuid}`" />
                        </div>
                        <small class="secao-avulsa-label">(Seção Avulsa)</small>
                      </div>
                    </li>
                </div>
             </div>       
            <div v-if="store.roteiroEmEdicao.ordemDia.length > 0">
              <div v-for="(sessao, indexSessao) in store.roteiroEmEdicao.ordemDia" :key="indexSessao">
                <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
                  <div v-for="(proposicao, indexProposicao) in subsessao.proposicoes">
                    <li class="nav-item sub-title flex-container">
                      <LinkGroup :enabledCollapse="true">
                        <template v-slot:link-pai>
                          <VisibilidadeElementoWrapper :id="`proposicao-${proposicao.codProposicao}`" />
                          <LinkMenuLateral id="" :titulo="`${proposicao.tituloFormatado}`"
                            :ancora="`div-proposicao-${proposicao.codProposicao}`"/>
                        </template>
                        <ul>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                              <VisibilidadeElementoWrapper :id="`parecerDoRelator-${proposicao.codProposicao}`" />
                              <LinkMenuLateral id="" :titulo="`Parecer do Relator`"
                                :ancora="`proposicao-parecerDoRelator-${proposicao.codProposicao}`"/>
                          </li>
                            <div v-if="proposicao.roteiro.secoesParecerDoRelator != null">
                              <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesParecerDoRelator" :key="indexSecao">
                                <li class="nav-item sub-title flex-container">
                                  <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                    <div>
                                      <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                      <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                    </div>
                                    <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                  </div>
                                </li>
                              </div>
                            </div>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                            <VisibilidadeElementoWrapper :id="`discussao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Discussão`"
                              :ancora="`proposicao-discussao-${proposicao.codProposicao}`"/>
                          </li>
                            <div v-if="proposicao.roteiro.secoesEncerramentoDiscussao != null">
                              <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesEncerramentoDiscussao" :key="indexSecao">
                                <li class="nav-item sub-title flex-container">
                                  <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                    <div>
                                      <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                      <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                    </div>
                                    <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                  </div>
                                </li>
                              </div>
                            </div>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                            <VisibilidadeElementoWrapper :id="`anuncioVotacao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Anúncio de Votação`"
                              :ancora="`proposicao-anuncioVotacao-${proposicao.codProposicao}`" />
                          </li>
                            <div v-if="proposicao.roteiro.secoesAnuncioVotacao != null">
                              <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesAnuncioVotacao" :key="indexSecao">
                                <li class="nav-item sub-title flex-container">
                                  <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                    <div>
                                      <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                      <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                    </div>
                                    <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                  </div>
                                </li>
                              </div>
                            </div>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                            <VisibilidadeElementoWrapper :id="`encaminhamento-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Encaminhamento`"
                              :ancora="`proposicao-andamento-${proposicao.codProposicao}`" />
                          </li>
                          <div v-if="proposicao.roteiro.secoesEncaminhamento != null">
                            <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesEncaminhamento" :key="indexSecao">
                              <li class="nav-item sub-title flex-container">
                                <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                  <div>
                                    <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                    <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                  </div>
                                  <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                </div>
                              </li>
                            </div>
                          </div>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                            <VisibilidadeElementoWrapper :id="`replica-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Réplica do Relator`"
                              :ancora="`proposicao-replica-${proposicao.codProposicao}`"/>
                          </li>
                          <div v-if="proposicao.roteiro.secoesReplica != null">
                            <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesReplica" :key="indexSecao">
                              <li class="nav-item sub-title flex-container">
                                <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                  <div>
                                    <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                    <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                  </div>
                                  <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                </div>
                              </li>
                            </div>
                          </div>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                            <VisibilidadeElementoWrapper :id="`bancada-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Orientação de Bancada`"
                              :ancora="`proposicao-bancada-${proposicao.codProposicao}`" />
                          </li>
                          <div v-if="proposicao.roteiro.secoesBancada != null">
                            <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesBancada" :key="indexSecao">
                              <li class="nav-item sub-title flex-container">
                                <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                  <div>
                                    <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                    <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                  </div>
                                  <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                </div>
                              </li>
                            </div>
                          </div>
                          <li class="nav-item sub-title flex-container requerimentos-container">
                            <VisibilidadeElementoWrapper :id="`votacao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Votação`"
                              :ancora="`proposicao-votacao-${proposicao.codProposicao}`" />
                          </li>
                          <div v-if="proposicao.roteiro.secoesVotacao != null">
                            <div v-for="(secao, indexSecao) in proposicao.roteiro.secoesVotacao" :key="indexSecao">
                              <li class="nav-item sub-title flex-container">
                                <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                                  <div>
                                    <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                                    <LinkMenuLateral id="" :titulo="`${secao.titulo}`" :ancora="`${secao.uuid}`" />
                                  </div>
                                  <small class="secao-avulsa-label">(Seção Avulsa)</small>
                                </div>
                              </li>
                            </div>
                          </div>
                        </ul>
                      </LinkGroup>
                    </li>
                  </div>
                </div>
              </div>
            </div>

            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false">
                <VisibilidadeElementoWrapper id="encerramento" titulo="Tipo de Finalização" />
                <LinkMenuLateral id="botao-link-finalizacao" titulo="Tipo de Finalização"
                  ancora="div-secao-encerramento" />
              </LinkGroup>
            </li>

            <div v-if="store.roteiroEmEdicao.secoesEncerramento && store.roteiroEmEdicao.secoesEncerramento.length > 0">
                <div v-for="(secao, indexSecao) in store.roteiroEmEdicao.secoesEncerramento" :key="indexSecao">
                    <li class="nav-item sub-title flex-container">
                      <div class="secao-avulsa-container d-flex justify-content-between align-items-center">
                        <div>
                          <VisibilidadeElementoWrapper :id="`${secao.uuid}`" />
                          <LinkMenuLateral id="" :titulo="`${secao.titulo}`" 
                          :ancora="`${secao.uuid}`" />
                        </div>
                        <small class="secao-avulsa-label">(Seção Avulsa)</small>
                      </div>
                    </li>
                </div>
             </div>

            
          </div>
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

.secao-avulsa-container {
  border: 2px solid #b6e7b0;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.secao-avulsa-container:hover,.requerimentos-container:hover{
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.secao-avulsa-label {
  font-size: 0.675rem;
  color: #6c757d;
  margin-left: 10px;
}
ul {
  padding-left: 1rem;
}

</style>