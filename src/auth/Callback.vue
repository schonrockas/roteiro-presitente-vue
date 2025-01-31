<script setup lang="ts">
import {onMounted} from 'vue';
import AuthService from './AuthService';
import UsuarioService from '@/models/usuario/services/UsuarioService';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useRouter} from 'vue-router';

const router = useRouter();

onMounted(async () => {
  const {setUsuario} = useUsuarioStore();
  const user = await AuthService.getUser();
  if (user) {
    const usuario = await UsuarioService.criarUsuario(user);
    setUsuario(usuario);
  }
  router.push('/');
});
</script>

<template>
  <div>Carregando..</div>
</template>
