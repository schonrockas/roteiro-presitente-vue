import {ref, Ref, watch, WatchStopHandle} from 'vue';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {storeToRefs} from 'pinia';

interface UseProcedimentalModeloApiReturn {
  processando: Ref<boolean>;
  obterModeloRoteiro: () => Promise<void>;
  salvarModelo: () => Promise<void>;
  stopWatch: () => void;
}

export const useProcedimentalModeloApi = (roteiroProcedimental: Ref<RoteiroProcedimental>): UseProcedimentalModeloApiReturn => {
  const processando = ref(false);
  const msg = useCustomToast();
  const {usuarioLogado} = storeToRefs(useUsuarioStore());

  const obterModeloRoteiro = async (): Promise<void> => {
    if (!usuarioLogado.value?.getPerfilAtivo()) {
      msg.showError('Erro ao obter perfil do usuário.');
      return;
    }

    try {
      processando.value = true;
      const {data} = await axios.get<RoteiroProcedimental>(
        `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/procedimental`
      );

      if (data) {
        roteiroProcedimental.value = data;
        msg.showSuccess('Modelo carregado com sucesso!');
      } else {
        msg.showSuccess('Nenhum modelo encontrado. Você pode criar um novo modelo.');
      }
    } catch (error) {
      msg.showError(tratarErroPadrao(error));
    } finally {
      processando.value = false;
    }
  };

  const salvarModelo = async (): Promise<void> => {
    if (!usuarioLogado.value?.getPerfilAtivo()) {
      msg.showError('Erro ao obter perfil do usuário.');
      return;
    }

    if (!roteiroProcedimental.value) {
      msg.showError('Nenhum conteúdo para salvar.');
      return;
    }

    try {
      processando.value = true;
      await axios.post(
        `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/procedimental`,
        roteiroProcedimental.value
      );
      msg.showSuccess('Modelo salvo com sucesso!');
    } catch (error) {
      msg.showError(tratarErroPadrao(error));
    } finally {
      processando.value = false;
    }
  };

    // Armazena a referência do watch
    const stopHandle: WatchStopHandle = watch(
      () => usuarioLogado.value?.getPerfilAtivo(),
      () => {
          obterModeloRoteiro();
        }

    );

    // Retorna a função para parar o watch
    const stopWatch = (): void => stopHandle();

  return {
    processando,
    obterModeloRoteiro,
    salvarModelo,
    stopWatch
  };
};
