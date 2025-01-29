<script setup lang="ts">
import { useUsuarioStore } from '@/models/usuario/services/UseUsuarioStore';
import { ref } from 'vue';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const usuarioStore = useUsuarioStore();
const usuarioLogado = usuarioStore.usuarioLogado;
const perfilSelecionado = ref(usuarioLogado?.getPerfilAtivo());

const perfisDisponiveis = [
  { label: 'Plenário', value: 1 },
  { label: 'Comissão', value: 2 }
];

const selecionarPerfil = (perfil: number): void => {
  perfilSelecionado.value = perfil;
};

console.log(usuarioLogado);
</script>

<template>
  <div class="container-fluid container--custom">
    <nav class="navbar navbar-expand-sm navbar-dark bg-green">
      <a
        class="navbar-brand"
        href="/"
      >
        <img
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACcAAAAnCAMAAAC7faEHAAAAAXNSR0IB2cksfwAAAAlwSFlzAAALEwAACxMBAJqcGAAAAJBQTFRF////o9bvZrrmst3y3vHdZ7rlC5HWhcjq0+zS4PH6dsHo8Pj8ZrrlV7PjKp7bSK3gOaXdKZ/bhcjrSK3hs9zyo9bwWLPjGpjZV7TjlM/tpNbv0ev34fL60er48Pj9wuT1G5jY7/j90er3wuP10ev46fbpvuO7s96vqNmkktCNfMd2Z75fUbRJyOfG0+zR6fboMTZAxQAAAONJREFUeJzd1EsLgkAQB/AZyseqGEkUBREdOnTo+3+cyoJACw2jl5atj62g1Dl4iP63HX67Ls4yCLQgIBIUR1LtLoyB3QgOL/W65hH0kODkA4Bco1MCAPNc7die5jSf9l3dozgLvTvFdQLTpfxnNJhD6we/30873g8m8X603azaBUcC4C9IzXZbiDvhouT1K611wYGq6K8WJUvdWFU4Jc5v0rNL3WCbV3Q/Jrnv8ulGG269k5BD+8O9Mp4z6CcFzpFd7SJXEu4mORXzSOx8X0ZLhGmj+rho8T9uVj6q0siUIZ7mAcpCUnNhOb5jAAAAAElFTkSuQmCC"
          width="30"
          height="30"
          alt=""
          class="mx-2"
        >
        <span class="cd-forms__sigla">RP</span>
        <span class="cd-forms__nome">Roteiro Presidente</span>
        <span id="subtituloPagina" />
      </a>

      <button
        class="navbar-toggler"
        type="button"
        data-toggle="collapse"
        data-target="#navbarText"
        aria-controls="navbarText"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon" />
      </button>

      <div
        id="navbarText"
        class="collapse navbar-collapse d-flex justify-content-end"
      >
        <ul class="navbar-nav mr-auto" />
        <span class="navbar-text">
          <div
            v-if="usuarioLogado"
            class="d-flex align-items-center text-white"
          >
            <i class="fas fa-user mx-2" />
            <span>{{ usuarioLogado.nomeUsuarioFormatado() }}</span>
            <div class="dropdown mx-2">
              <button
                id="dropdownMenuButton"
                class="btn btn-secondary dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Selecionar Perfil
              </button>
              <ul
                class="dropdown-menu"
                aria-labelledby="dropdownMenuButton"
              >
                <li
                  v-for="perfil in perfisDisponiveis"
                  :key="perfil.value"
                >
                  <a
                    class="dropdown-item"
                    @click="selecionarPerfil(perfil.value)"
                  >
                    {{ perfil.label }}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </span>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.navbar-text .dropdown-menu {
  background-color: #343a40;
  color: #fff;
}

.navbar-text .dropdown-item {
  color: #fff;
}

.navbar-text .dropdown-item:hover {
  background-color: #495057;
}
</style>