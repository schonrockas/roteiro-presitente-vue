<script setup lang="ts">
import {ref, watch, onMounted, onUnmounted} from 'vue';
import {useRouter} from 'vue-router';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import MenuNevagacao from '@/components/MenuNavegacao.vue';
import {useModeloStore} from '@/stores/useModeloStore';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';
import FullScreenLoader from '@/components/FullScreenLoader.vue';
import {storeToRefs} from 'pinia';
import roteiroService from '@/views/roteiro/service/roteiroService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import ItemProcedimentaisNavegacao from '@/components/ItemProcedimentaisNavegacao.vue';
import DestaqueNavegacao from '@/components/DestaqueNavegacao.vue';

const store = useRoteiroStore();
const {roteiroProposicao, roteiroPresidente, roteiroProcedimental, roteiroDestaques} = storeToRefs(useModeloStore());

const {secaoRoteiroEmApresentacao, enviarMensagemAvancarSlide} =
  useHandleApresentacao(store.roteiroEmEdicao);

const fullScreenLoaderRef = ref();
const router = useRouter();

const {usuarioLogado} = useUsuarioStore();

const handleNovoRoteiro = async (): Promise<void> => {
  if (usuarioLogado) {
    roteiroService
      .obterRoteiroOrgao(usuarioLogado.getPerfilAtivo())
      .then((data) => {
        store.atualizarRoteiro(data);
      });
  }
  fullScreenLoaderRef.value.showLoader();
  setTimeout(() => {
    fullScreenLoaderRef.value.hideLoader();
  }, 1000);
};

const handleRoteirosSalvos = (): void => {
  fullScreenLoaderRef.value.showLoader();
  if (router.currentRoute.value.path === '/roteiros') {
    setTimeout(() => {
      fullScreenLoaderRef.value.hideLoader();
    }, 1000);
  }
};

const handleScroll = (): void => {
  const container = document.querySelector('.nav-scrollable-container');
  if (container) {
    const event = new Event('scroll');
    container.dispatchEvent(event);
  }
};

onMounted(() => {
  const container = document.querySelector('.alc-layout');
  if (container) {
    container.addEventListener('scroll', handleScroll);
  }
});

onUnmounted(() => {
  const container = document.querySelector('.nav-scrollable-container');
  if (container) {
    container.removeEventListener('scroll', handleScroll);
  }
});

watch(
  () => router.currentRoute.value,
  () => {
    fullScreenLoaderRef.value.hideLoader();
  }
);
</script>

<template>
  <div class="alc-layout">
    <FullScreenLoader ref="fullScreenLoaderRef" />
    <div class="alc-layout__content">
      <div class="nav-scrollable-container">
        <ul class="nav flex-column">
          <li class="mt-3 text-center">
            <div class="col-sm title">
              <h5>ROTEIROS</h5>
            </div>
          </li>
          <li class="mt-3 text-center" />
          <li class="nav-item sub-title">
            <RouterLink
              to="/"
              @click="handleNovoRoteiro"
            >
              <button
                id="botao-novo-roteiro"
                class="btn btn-link"
              >
                Novo Roteiro
              </button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink
              to="/roteiros"
              @click="handleRoteirosSalvos"
            >
              <button
                id="botao-roteiros-salvos"
                class="btn btn-link"
              >
                Roteiros Salvos
              </button>
            </RouterLink>
          </li>
          <li class="nav-item sub-title">
            <RouterLink to="/modelos">
              <button
                id="botao-modelos"
                class="btn btn-link"
              >
                Modelos
              </button>
            </RouterLink>
          </li>
          <li class="mt-3 text-center">
            <hr />
          </li>

          <li
            class="scroll-here"
            v-if="store.roteiroEmEdicao.codOrgao"
          >
            <MenuNevagacao
              v-model="store.roteiroEmEdicao.roteiro"
              :secao-roteiro-em-apresentacao="secaoRoteiroEmApresentacao"
              @apresentar-secao="enviarMensagemAvancarSlide"
            />
          </li>

          <li v-if="!roteiroProposicao.isVisivel && roteiroPresidente">
            <MenuNevagacao
              v-model="roteiroPresidente"
              :secao-roteiro-em-apresentacao="secaoRoteiroEmApresentacao"
            />
          </li>

          <li v-if="roteiroProposicao.isVisivel">
            <RoteiroProposicaoNavegacao
              v-model="roteiroProposicao"
              :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
            />
          </li>

          <li v-if="roteiroProcedimental && roteiroProcedimental.isVisivel">
            <ItemProcedimentaisNavegacao
              v-model="roteiroProcedimental"
              :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
              :enable-collapse="false"
              titulo="Modelo"/>
          </li>

          <li v-if="roteiroDestaques && roteiroDestaques.isVisivel">
            <DestaqueNavegacao
               v-model="roteiroDestaques"
            />
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
ul {
  padding-left: 1rem;
}
</style>
