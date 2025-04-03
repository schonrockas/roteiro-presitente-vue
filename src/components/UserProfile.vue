<script setup lang="ts">
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {watch, onMounted, computed} from 'vue';
import AuthService from '@/auth/AuthService';
import axios from '@/plugins/axios';

const store = useUsuarioStore();

const salvarPerfilSelecionado = (perfil: number): void => {
  localStorage.setItem('perfilSelecionado', perfil.toString());
};

watch(
  () => store.usuarioLogado?.perfilAtivo,
  (newPerfil) => {
    if (store.usuarioLogado && newPerfil !== null && newPerfil !== undefined) {
      salvarPerfilSelecionado(newPerfil);
      if (store.usuarioLogado) {
        store.usuarioLogado.setPerfilAtivo(newPerfil);
      }
    }
  }
);

const opcoesPerfis = computed(() => {
  return store.usuarioLogado?.getOpcoesPerfis();
});

onMounted(() => {
  const perfilSelecionado = localStorage.getItem('perfilSelecionado');
  if (perfilSelecionado) {
    store.usuarioLogado?.setPerfilAtivo(Number(perfilSelecionado));
  }
});

const sair = (): void => {
  axios.post('/v1/auth/logout').then(() => {
    AuthService.signOut();
  });
};
</script>

<template>
  <span class="navbar-text">
    <div class="d-flex align-items-center text-white">
      <div class="d-flex align-items-center usuario-logado dropdown">
        <div
          id="dropdownMenuButton"
          class="d-flex align-items-center dropdown-toggle"
          data-bs-toggle="dropdown"
          aria-expanded="false"
          style="cursor: pointer"
        >
          <i class="fas fa-user mx-2" />
          <span>
            {{
              store.usuarioLogado?.nomeUsuarioFormatado() ??
              'Usuário Sem Permissão'
            }}
          </span>
        </div>
        <ul
          class="dropdown-menu dropdown-menu-end"
          aria-labelledby="dropdownMenuButton"
        >
          <li>
            <a
              class="dropdown-item"
              href="#"
              @click="sair"
            >
              Sair
            </a>
          </li>
        </ul>
      </div>
      <div class="mx-2">
        <BFormSelect
          v-if="store.usuarioLogado && opcoesPerfis && opcoesPerfis?.length > 0"
          v-model="store.usuarioLogado.perfilAtivo"
          class="form-select bg-secondary text-white"
          :options="opcoesPerfis"
        />
      </div>
    </div>
  </span>
</template>

<style scoped>
.navbar-text .form-select {
  background-color: #343a40;
  color: #fff;
  border: none;
}

.navbar-text .form-select:focus {
  box-shadow: none;
  border-color: #495057;
}

.usuario-logado .dropdown-menu {
  background-color: #343a40;
  color: #fff;
}

.usuario-logado .dropdown-item {
  color: #fff;
}

.usuario-logado .dropdown-item:hover {
  background-color: #495057;
}
</style>
