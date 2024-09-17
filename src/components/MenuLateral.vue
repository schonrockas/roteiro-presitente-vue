<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import VisibilidadeElementoWrapper from './VisibilidadeElementoWrapper.vue';
import LinkMenuLateral from './LinkMenuLateral.vue';
import LinkGroup from './LinkGroup.vue';
import { useHandleApresentacao } from '@/composables/useHandleApresentacao';

const store = useRoteiroStore();
const key = ref(0);
const isSectionOpen = ref(false);

const {isApresentando} = useHandleApresentacao(store.roteiroEmEdicao);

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
            <div class="presentation-status" v-if="isApresentando">
              <font-awesome-icon class="dot-icon" icon="fa-circle" />
              <span class="blinking-text">Apresentando</span>
            </div>
            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false">
                <VisibilidadeElementoWrapper id="abertura" titulo="Abertura" />
                <LinkMenuLateral id="botao-link-abertura" titulo="Abertura" ancora="div-sessao-abertura" />
              </LinkGroup>
            </li>
            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false">
                <VisibilidadeElementoWrapper id="atas" titulo="Atas" />
                <LinkMenuLateral id="botao-link-atas" titulo="Atas" ancora="div-sessao-atas" />
              </LinkGroup>
            </li>
            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false">
                <VisibilidadeElementoWrapper id="expediente" titulo="Expediente" />
                <LinkMenuLateral id="botao-link-expediente" titulo="Expediente" ancora="div-sessao-expediente" />
              </LinkGroup>
            </li>
            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false">
                <VisibilidadeElementoWrapper id="linkExpediente" titulo="Link Expediente" />
                <LinkMenuLateral id="botao-link-linkExpediente" titulo="Link Expediente"
                  ancora="div-sessao-linkExpediente" />
              </LinkGroup>
            </li>

            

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
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`parecerDoRelator-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Parecer do Relator`"
                              :ancora="`parecerDoRelator-${proposicao.codProposicao}`"/>
                          </li>
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`discussao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Discussão`"
                              :ancora="`discussao-${proposicao.codProposicao}`"/>
                          </li>
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`anuncioVotacao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Anúncio de Votação`"
                              :ancora="`anuncioVotacao-${proposicao.codProposicao}`" />
                          </li>
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`encaminhamento-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Encaminhamento`"
                              :ancora="`encaminhamento-${proposicao.codProposicao}`" />
                          </li>
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`replica-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Réplica do Relator`"
                              :ancora="`replica-${proposicao.codProposicao}`"/>
                          </li>
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`orientacaoBancada-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Orientação de Bancada`"
                              :ancora="`orientacaoBancada-${proposicao.codProposicao}`" />
                          </li>
                          <li class="nav-item sub-title flex-container">
                            <VisibilidadeElementoWrapper :id="`votacao-${proposicao.codProposicao}`" />
                            <LinkMenuLateral id="" :titulo="`Votação`"
                              :ancora="`votacao-${proposicao.codProposicao}`" />
                          </li>
                        </ul>
                      </LinkGroup>
                    </li>
                  </div>
                </div>
              </div>
            </div>

            <li class="nav-item sub-title flex-container">
              <LinkGroup :enabledCollapse="false">
                <VisibilidadeElementoWrapper id="finalizacao" titulo="Tipo de Finalização" />
                <LinkMenuLateral id="botao-link-finalizacao" titulo="Tipo de Finalização"
                  ancora="div-sessao-finalizacao" />
              </LinkGroup>
            </li>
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
  /* Adjust the value as needed */
}
.presentation-status {
  display: flex;
  align-items: center;
  font-size: 16px;
}

.dot-icon {
  color: red;
  margin-right: 8px;
  font-size: 10px; /* Adjust size of the dot */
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
</style>