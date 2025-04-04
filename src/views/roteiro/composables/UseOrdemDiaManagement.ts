import {Ref, ref, useTemplateRef} from 'vue';
import axios from '@/plugins/axios';
import {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {Reuniao} from '@/views/roteiro/domain/roteiro';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import {Sessao} from '@/views/ordemDia/types/Proposicao';

export function useOrdemDiaManagement(
  roteiroEmEdicao: RoteiroPresidente,
  enviarMensagemAtualizarSlides: () => void
): {
  processandoOrdemDia: Ref<boolean>;
  obterOrdemDiaReuniao: () => Promise<void>;
  obterPlaceHoldersReuniaoSelecionada: () => Promise<Reuniao>;
  atualizarOrdemDia: (processandoMenuLateral: Ref<boolean>) => Promise<void>;
  atualizarOradores: (processandoMenuLateral: Ref<boolean>) => Promise<void>;
  ordemDiaComponent: Ref<unknown>;
} {
  const msg = useCustomToast();
  const processandoOrdemDia = ref(false);
  const ordemDiaComponent = useTemplateRef('ordemDia');

  const obterOrdemDiaReuniao = async (): Promise<void> => {
    return new Promise((resolve, reject) => {
      processandoOrdemDia.value = true;
      axios
        .get<Sessao[]>(
          `/v1/ordemDia/orgao/${roteiroEmEdicao.codOrgao}/reuniao/${roteiroEmEdicao.reuniaoSelecionada?.value}`
        )
        .then(({data}) => {
          roteiroEmEdicao.mergeOrdemDia(data);
          resolve();
        })
        .catch((error) => {
          msg.showError(tratarErroPadrao(error));
          reject();
        })
        .finally(() => (processandoOrdemDia.value = false));
    });
  };

  const obterPlaceHoldersReuniaoSelecionada = async (): Promise<Reuniao> => {
    return new Promise((resolve, reject) => {
      processandoOrdemDia.value = true;
      axios
        .get<Reuniao>(
          `/v1/reunioes/${roteiroEmEdicao.reuniaoSelecionada?.value}`
        )
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          msg.showError(tratarErroPadrao(error));
          reject();
        });
    });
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
      const proposicoes = roteiroEmEdicao.getProposicoesIndex();
      const promises: Promise<void>[] = [];
      for (const proposicao of proposicoes.values()) {
        const promise = axios
          .get(
            `/v1/oradores/orgao/${roteiroEmEdicao.codOrgao}/proposicao/${proposicao.codProposicao}`
          )
          .then(({data}) => {
            Object.assign(proposicao.roteiro.oradores, data);
          });
        promises.push(promise);
      }
      await Promise.all(promises);
      processandoMenuLateral.value = false;
      processandoOrdemDia.value = false;
    }
  };

  return {
    processandoOrdemDia,
    obterOrdemDiaReuniao,
    obterPlaceHoldersReuniaoSelecionada,
    atualizarOrdemDia,
    atualizarOradores,
    ordemDiaComponent,
  };
}
