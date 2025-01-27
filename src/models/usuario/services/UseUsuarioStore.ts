import {defineStore} from 'pinia';
import {ref} from 'vue';
import {Usuario} from '../negocio/Usuario';

export const useUsuarioStore = defineStore('usuarioLogado', () => {
  const usuarioLogado = ref<Usuario | null>(null);

  const logout = (): void => {
    usuarioLogado.value = null;
  };

  const setUsuario = (usuario: Usuario): void => {
    usuarioLogado.value = usuario;
  };

  return {
    usuarioLogado,
    logout,
    setUsuario,
  };
});
