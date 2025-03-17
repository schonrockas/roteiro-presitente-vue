import {Ref, ref, useTemplateRef} from 'vue';
import axios from '@/plugins/axios';
import {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {Sessao, Reuniao} from '@/views/roteiro/domain/roteiro';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';

export function useOrdemDiaManagement(
  roteiroEmEdicao: RoteiroPresidente,
  enviarMensagemAtualizarSlides: () => void
): {
  processandoOrdemDia: Ref<boolean>;
  atualizarReuniao: () => Promise<void>;
  atualizarOrdemDia: (processandoMenuLateral: Ref<boolean>) => Promise<void>;
  atualizarOradores: (processandoMenuLateral: Ref<boolean>) => Promise<void>;
  ordemDiaComponent: Ref<unknown>;
} {
  const msg = useCustomToast();
  const processandoOrdemDia = ref(false);
  const ordemDiaComponent = useTemplateRef('ordemDia');

  const atualizarReuniao = async (): Promise<void> => {
    try {
      processandoOrdemDia.value = true;
      axios
        .get<Sessao[]>(
          `/v1/ordemDia/orgao/${roteiroEmEdicao.codOrgao}/reuniao/${roteiroEmEdicao.reuniaoSelecionada?.value}`
        )
        .then(({data}) => {
          roteiroEmEdicao.mergeOrdemDia(data);
        })
        .catch((error) => msg.showError(tratarErroPadrao(error)))
        .finally(() => (processandoOrdemDia.value = false));

      axios
        .get<Reuniao>(
          `/v1/reunioes/${roteiroEmEdicao.reuniaoSelecionada?.value}`
        )
        .then(({data}) => {
          roteiroEmEdicao.substituirPlaceholders(data);
        })
        .catch((error) => msg.showError(tratarErroPadrao(error)));
    } catch (error) {
      console.error(error);
      msg.showError(tratarErroPadrao(error));
    }
  };

  const atualizarOrdemDia = async (
    processandoMenuLateral: Ref<boolean>
  ): Promise<void> => {
    processandoMenuLateral.value = true;
    processandoOrdemDia.value = true;
    try {
      const {data} = await axios.get(
        `/v1/roteiros/${roteiroEmEdicao.codRoteiroPresidente}/ordemDia`
      );
      roteiroEmEdicao.mergeOrdemDia(data);
      enviarMensagemAtualizarSlides();
    } catch (error) {
      console.error(error);
      msg.showError(tratarErroPadrao(error));
    } finally {
      processandoMenuLateral.value = false;
      processandoOrdemDia.value = false;
    }
  };

  const atualizarOradores = async (
    processandoMenuLateral: Ref<boolean>
  ): Promise<void> => {
    if (ordemDiaComponent.value) {
      processandoMenuLateral.value = true;
      processandoOrdemDia.value = true;
      await ordemDiaComponent.value.atualizarOradores();
      processandoMenuLateral.value = false;
      processandoOrdemDia.value = false;
    }
  };

  return {
    processandoOrdemDia,
    atualizarReuniao,
    atualizarOrdemDia,
    atualizarOradores,
    ordemDiaComponent,
  };
}
