<script setup lang="ts">
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {ref, watch, onMounted} from 'vue';
import {CategoriaOrgao} from '@/views/roteiro/domain/roteiro';
import AuthService from '@/auth/AuthService';

const {usuarioLogado, logout} = useUsuarioStore();

const perfilSelecionado = ref<number | null>(null);

const perfisDisponiveis = ref<{label: string; value: number}[]>([]);

if (usuarioLogado?.isPlenario()) {
  perfisDisponiveis.value.push({
    label: 'Plenário',
    value: CategoriaOrgao.Plenario,
  });
}
if (usuarioLogado?.isComissao()) {
  perfisDisponiveis.value.push({
    label: 'Comissão',
    value: CategoriaOrgao.Comissao,
  });
}

const carregarPerfilSelecionado = (): void => {
  const perfilSalvo = localStorage.getItem('perfilSelecionado');
  if (perfilSalvo) {
    perfilSelecionado.value = Number(perfilSalvo);
    if (usuarioLogado) {
      usuarioLogado.setPerfilAtivo(perfilSelecionado.value);
    }
  } else if (perfisDisponiveis.value.length === 1) {
    perfilSelecionado.value = perfisDisponiveis.value[0].value;
    if (usuarioLogado) {
      usuarioLogado.setPerfilAtivo(perfilSelecionado.value);
    }
  } else {
    perfilSelecionado.value = usuarioLogado?.getPerfilAtivo() || null;
  }
};

const salvarPerfilSelecionado = (perfil: number): void => {
  localStorage.setItem('perfilSelecionado', perfil.toString());
};

watch(perfilSelecionado, (newPerfil) => {
  if (newPerfil !== null) {
    salvarPerfilSelecionado(newPerfil);
    if (usuarioLogado) {
      usuarioLogado.setPerfilAtivo(newPerfil);
    }
  }
});

onMounted(() => {
  carregarPerfilSelecionado();
});

const sair = (): void => {
  AuthService.signOut().then(() => {
    logout();
  });
};
</script>

<template>
  <span class="navbar-text">
    <div
      v-if="usuarioLogado"
      class="d-flex align-items-center text-white"
    >
      <div class="d-flex align-items-center usuario-logado dropdown">
        <div
          class="d-flex align-items-center dropdown-toggle"
          id="dropdownMenuButton"
          data-bs-toggle="dropdown"
          aria-expanded="false"
          style="cursor: pointer"
        >
          <i class="fas fa-user mx-2" />
          <span>{{ usuarioLogado.nomeUsuarioFormatado() }}</span>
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
        <select
          v-model="perfilSelecionado"
          class="form-select bg-secondary text-white"
        >
          <option
            v-for="perfil in perfisDisponiveis"
            :key="perfil.value"
            :value="perfil.value"
          >
            {{ perfil.label }}
          </option>
        </select>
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
