<script setup lang="ts">
import { ref } from 'vue';
import { computed } from 'vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';

const roteiroStore = useRoteiroStore();
//inserir um valor para o map exibicoes

roteiroStore.exibicoes.set('abertura', false);
//como faço para o valor default ser true?
alert(roteiroStore.exibicoes.get('abertura1'));

const alternarVisibilidadeAbertura = () => {
  roteiroStore.alternarVisibilidadeAbertura();
};
</script>

<template>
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

          <li class="nav-item sub-title flex-container">
            <button class="btn btn-link" id="botao-roteiros-salvos"> Abertura </button>
            <font-awesome-icon @click="alternarVisibilidadeAbertura"
              :icon="['fa', roteiroStore.exibirAbertura ? 'eye' : 'eye-slash']" alt="Abrir roteiro" title="Visivel"
              class="icon-eye" />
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