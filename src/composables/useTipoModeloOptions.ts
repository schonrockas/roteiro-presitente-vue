import {SelectOption} from '@/components/AutocompleteAsync.vue';
import TipoModeloService from '@/services/TipoModeloService';
import {useCustomToast} from '@/utils/messageToast';
import {onMounted, Ref, ref} from 'vue';

export function useTipoModeloOptions(): {
  tipoModeloOptions: Ref<SelectOption[]>;
  atualizarTiposModelo: () => void;
} {
  const tipoModeloOptions = ref<SelectOption[]>([]);

  const msg = useCustomToast();

  const obterTiposModelo = (): void => {
    TipoModeloService.obterTiposModelo()
      .then((tiposModelo) => (tipoModeloOptions.value = tiposModelo))
      .catch((error) => msg.showError(error));
  };

  const atualizarTiposModelo = (): void => {
    obterTiposModelo();
  };

  onMounted(() => {
    obterTiposModelo();
  });

  return {
    tipoModeloOptions,
    atualizarTiposModelo,
  };
}
