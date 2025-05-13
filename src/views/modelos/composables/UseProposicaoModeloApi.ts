import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {RoteiroProposicao} from '@/views/ordemDia/types/Proposicao';
import {storeToRefs} from 'pinia';
import {ref, Ref, watch, WatchStopHandle} from 'vue';

export const useProposicaoModeloApi = (
  roteiroProposicao: Ref<RoteiroProposicao>,
  tipoProposicaoSelecionada: Ref<SelectOption | null>
): {
  processando: Ref<boolean>;
  obterModeloRoteiro: () => Promise<void>;
  salvarModelo: () => Promise<void>;
  stopWatch: () => void;
} => {
  const msg = useCustomToast();

  const {usuarioLogado} = storeToRefs(useUsuarioStore());

  const processando = ref(false);

  const obterModeloRoteiro = async (): Promise<void> => {
    if (!tipoProposicaoSelecionada.value) return;

    try {
      processando.value = true;
      const {data} = await axios.get<RoteiroProposicao>(
        `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/tipoProposicao/${tipoProposicaoSelecionada.value}`
      );
      Object.assign(roteiroProposicao.value, data);
    } catch (error) {
      msg.showError(tratarErroPadrao(error));
    } finally {
      processando.value = false;
    }
  };

  const salvarModelo = async (): Promise<void> => {
    if (!tipoProposicaoSelecionada.value) {
      msg.showError('Selecione um tipo de proposição primeiro.');
      return;
    }

    try {
      processando.value = true;
      await axios.post(
        `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/tipoProposicao/${tipoProposicaoSelecionada.value}`,
        roteiroProposicao.value
      );
      msg.showSuccess('Modelo salvo com sucesso.');
    } catch (e) {
      msg.showError(tratarErroPadrao(e));
    } finally {
      processando.value = false;
    }
  };

  // Armazena a referência do watch
  const stopHandle: WatchStopHandle = watch(
    () => usuarioLogado.value?.getPerfilAtivo(),
    () => {
      if (tipoProposicaoSelecionada.value) {
        obterModeloRoteiro();
      }
    }
  );

  // Retorna a função para parar o watch
  const stopWatch = (): void => stopHandle();

  return {
    processando,
    obterModeloRoteiro,
    salvarModelo,
    stopWatch,
  };
};
