import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {CategoriaOrgao, Roteiro} from '@/views/roteiro/domain/roteiro';
import roteiroService from '@/views/roteiro/service/roteiroService';
import {storeToRefs} from 'pinia';
import {ref, Ref, watch} from 'vue';

export const useRoteiroModeloApi = (
  roteiroModelo: Ref<Roteiro | null>
): {
  processando: Ref<boolean>;
  obterModeloRoteiro: () => Promise<void>;
  salvarModelo: () => Promise<void>;
} => {
  const msg = useCustomToast();

  const {usuarioLogado} = storeToRefs(useUsuarioStore());

  const processando = ref(false);

  const obterModeloRoteiro = async (): Promise<void> => {
    try {
      processando.value = true;
      const roteiroForm = await roteiroService.obterRoteiroOrgao(
        usuarioLogado.value?.getPerfilAtivo() || CategoriaOrgao.Plenario
      );

      roteiroModelo.value = roteiroForm.roteiro;
    } catch (e) {
      msg.showError(tratarErroPadrao(e));
    } finally {
      processando.value = false;
    }
  };

  const salvarModelo = async (): Promise<void> => {
    try {
      processando.value = true;
      await axios.post(
        `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}`,
        roteiroModelo.value
      );
      msg.showSuccess('Modelo salvo com sucesso.');
    } catch (e) {
      msg.showError(tratarErroPadrao(e));
    } finally {
      processando.value = false;
    }
  };

  watch(
    () => usuarioLogado.value?.getPerfilAtivo(),
    () => {
      obterModeloRoteiro();
    }
  );

  return {
    processando,
    obterModeloRoteiro,
    salvarModelo,
  };
};
