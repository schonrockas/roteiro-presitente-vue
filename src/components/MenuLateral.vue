<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';

const store = useRoteiroStore();
const key = ref(0);
const visibilidadeAbertura = computed(() => store.roteiroEmEdicao.visibilidadeComponentes.get('abertura'));

const alternarVisibilidade = (item: string) => {
  store.alternarVisibilidade(item);
  key.value++;
};
watch(store.roteiroEmEdicao, (async (roteiro) => {
  console.log('ordem dia', store.roteiroEmEdicao.ordemDia);
}));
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
          <!-- tag para divisao -->
          <li class="mt-3 text-center ">
            <hr>
          </li>
          <div v-if="store.roteiroEmEdicao.categoriaOrgao">
            <li class="nav-item sub-title flex-container">
              <LinkMenuLateral id="botao-link-abertura" titulo="Abertura" ancora="div-sessao-abertura" />
              <VisibilidadeElemento id="abertura" titulo="Abertura" />
            </li>
            <div v-if="store.roteiroEmEdicao.ordemDia.length > 0">
              <div v-for="(sessao, indexSessao) in store.roteiroEmEdicao.ordemDia" :key="indexSessao">
                <div v-for="(subsessao, indexSubsessao) in sessao.subsessao">
                  <div v-for="(proposicao, indexProposicao) in subsessao.proposicoes">
                    <li class="nav-item sub-title flex-container">
                      <LinkMenuLateral id="" :titulo="`${proposicao.tituloFormatado}`" :ancora="`div-proposicao-${proposicao.codProposicao}`" />
                      <VisibilidadeElemento id="abertura" titulo="Abertura" />
                    </li>
                  </div>
                </div>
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

.icon-eye {
  margin-left: auto;
  color: #007bff;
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
</style>