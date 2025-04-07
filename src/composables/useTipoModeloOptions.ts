import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import TipoModeloService from '@/services/TipoModeloService';
import {useCustomToast} from '@/utils/messageToast';
import {onMounted, Ref, ref, watch} from 'vue';

export function useTipoModeloOptions(): {
  tipoModeloOptions: Ref<SelectOption[]>;
  atualizarTiposModelo: () => void;
} {
  const tipoModeloOptions = ref<SelectOption[]>([]);
  const msg = useCustomToast();
  const userStore = useUsuarioStore();

  const obterTiposModelo = (): void => {
    if (!userStore.usuarioLogado?.getPerfilAtivo()) return;
    TipoModeloService.obterTiposModelo(
      userStore.usuarioLogado?.getPerfilAtivo()
    )
      .then((tiposModelo) => (tipoModeloOptions.value = tiposModelo))
      .catch((error) => msg.showError(error));
  };

  const atualizarTiposModelo = (): void => {
    obterTiposModelo();
  };

  onMounted(() => {
    obterTiposModelo();
  });

  watch(
    () => userStore.usuarioLogado?.getPerfilAtivo(),
    () => {
      obterTiposModelo();
    }
  );

  return {
    tipoModeloOptions,
    atualizarTiposModelo,
  };
}
