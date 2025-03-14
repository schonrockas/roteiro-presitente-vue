import {ref, Ref} from 'vue';
import {useCustomToast} from '@/utils/messageToast';
import RoteiroPresidente from '../domain/roteiro';
import {RoteiroPlaceholder} from '@/views/modelos/domain/RoteiroPresidentePlaceholders';
import ProcedimentalService from '@/views/ordemDia/services/ProcedimentalService';

export function useProcedimentaisComissao(roteiroEmEdicao: RoteiroPresidente): {
  processandoInversaoPauta: Ref<boolean>;
  processandoInversaoOrdemTrabalho: Ref<boolean>;
  obterProcedimentaisComissoes: () => Promise<void>;
} {
  const msg = useCustomToast();
  const processandoInversaoPauta = ref(false);
  const processandoInversaoOrdemTrabalho = ref(false);

  /**
   * Loads procedimentals for commissions
   */
  const obterProcedimentaisComissoes = async (): Promise<void> => {
    processandoInversaoPauta.value = true;
    processandoInversaoOrdemTrabalho.value = true;

    loadOrdemTrabalho()
      .catch((error) => msg.showError(error))
      .finally(() => (processandoInversaoOrdemTrabalho.value = false));

    loadInversaoPauta()
      .catch((error) => msg.showError(error))
      .finally(() => (processandoInversaoPauta.value = false));
  };

  const loadOrdemTrabalho = async (): Promise<void> => {
    const ordemTrabalhoDTO = await ProcedimentalService.loadOrdemTrabalho(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? '',
      roteiroEmEdicao.roteiro.uuid ?? ''
    );

    if (ordemTrabalhoDTO.autoresOrdemTrabalho.length > 0) {
      roteiroEmEdicao.roteiro.ordemTrabalho.valor =
        roteiroEmEdicao.roteiro.ordemTrabalho.valor.replace(
          RoteiroPlaceholder.autorOrdemTrabalho,
          ordemTrabalhoDTO.autoresOrdemTrabalho.join(', ')
        );
      roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel = true;
      roteiroEmEdicao.roteiro.ordemTrabalhoVotacaoNominal =
        ordemTrabalhoDTO.ordemTrabalhoNominal;
    } else {
      roteiroEmEdicao.roteiro.ordemTrabalho.isVisivel = false;
    }
  };

  const loadInversaoPauta = async (): Promise<void> => {
    const inversaoPautaTable = await ProcedimentalService.loadInversaoPauta(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? ''
    );

    if (inversaoPautaTable) {
      roteiroEmEdicao.roteiro.inversaoPauta.valor =
        roteiroEmEdicao.roteiro.inversaoPauta.valor.replace(
          RoteiroPlaceholder.inversaoPauta,
          inversaoPautaTable
        );
      roteiroEmEdicao.roteiro.inversaoPauta.isVisivel = true;
    } else {
      roteiroEmEdicao.roteiro.inversaoPauta.isVisivel = false;
    }
  };

  return {
    processandoInversaoPauta,
    processandoInversaoOrdemTrabalho,
    obterProcedimentaisComissoes,
  };
}
