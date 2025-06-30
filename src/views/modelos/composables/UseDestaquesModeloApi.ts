import {ref, Ref} from 'vue';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {RoteiroDestaques} from '@/views/ordemDia/types/Procedimental';

interface UseDestaquesModeloApiReturn {
  processando: Ref<boolean>;
  obterModeloRoteiro: () => Promise<void>;
  salvarModelo: () => Promise<void>;
}

export const useDestaquesModeloApi = (roteiroDestaques: Ref<RoteiroDestaques>): UseDestaquesModeloApiReturn => {
  const processando = ref(false);
  const msg = useCustomToast();
  const {usuarioLogado} = useUsuarioStore();

  const obterModeloRoteiro = async (): Promise<void> => {
    if (!usuarioLogado?.getPerfilAtivo()) {
      msg.showError('Erro ao obter perfil do usuário.');
      return;
    }

    try {
      processando.value = true;
      const {data} = await axios.get<RoteiroDestaques>(
        `/v1/modelo/orgao/${usuarioLogado.getPerfilAtivo()}/destaques`
      );

      if (data) {
        roteiroDestaques.value = data;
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
    if (!usuarioLogado?.getPerfilAtivo()) {
      msg.showError('Erro ao obter perfil do usuário.');
      return;
    }

    if (!roteiroDestaques.value) {
      msg.showError('Nenhum conteúdo para salvar.');
      return;
    }

    try {
      processando.value = true;
      await axios.post(
        `/v1/modelo/orgao/${usuarioLogado.getPerfilAtivo()}/destaques`,
        roteiroDestaques.value
      );
      msg.showSuccess('Modelo salvo com sucesso!');
    } catch (error) {
      msg.showError(tratarErroPadrao(error));
    } finally {
      processando.value = false;
    }
  };

  return {
    processando,
    obterModeloRoteiro,
    salvarModelo,
  };
};
