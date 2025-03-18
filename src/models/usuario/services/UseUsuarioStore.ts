import {defineStore} from 'pinia';
import {ref} from 'vue';
import {Usuario} from '../negocio/Usuario';

export const useUsuarioStore = defineStore('usuarioLogado', () => {
  const storedUser = sessionStorage.getItem('usuarioLogado');
  const parsedUser = storedUser ? JSON.parse(storedUser) : null;
  const initialUser = parsedUser
    ? new Usuario(
        parsedUser.ponto,
        parsedUser.nome,
        parsedUser.email,
        parsedUser.perfil
      )
    : null;

  const usuarioLogado = ref<Usuario | null>(initialUser);

  const logout = (): void => {
    usuarioLogado.value = null;
    sessionStorage.removeItem('usuarioLogado');
  };

  const setUsuario = (usuario: Usuario): void => {
    usuarioLogado.value = usuario;
    sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
  };

  return {
    usuarioLogado,
    logout,
    setUsuario,
  };
});
