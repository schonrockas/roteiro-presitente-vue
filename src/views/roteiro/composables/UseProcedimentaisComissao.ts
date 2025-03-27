import {ref, Ref} from 'vue';
import {useCustomToast} from '@/utils/messageToast';
import RoteiroPresidente from '../domain/roteiro';
import ProcedimentalService from '@/views/ordemDia/services/ProcedimentalService';

export function useProcedimentaisComissao(roteiroEmEdicao: RoteiroPresidente): {
  processandoInversaoPauta: Ref<boolean>;
  processandoInversaoOrdemTrabalho: Ref<boolean>;
  processandoExtraPauta: Ref<boolean>;
  obterProcedimentaisComissoes: () => Promise<void>;
} {
  const msg = useCustomToast();
  const processandoInversaoPauta = ref(false);
  const processandoInversaoOrdemTrabalho = ref(false);
  const processandoExtraPauta = ref(false);

  const obterProcedimentaisComissoes = async (): Promise<void> => {
    loadOrdemTrabalho()
      .catch((error) => msg.showError(error))
      .finally(() => (processandoInversaoOrdemTrabalho.value = false));

    loadInversaoPauta()
      .catch((error) => msg.showError(error))
      .finally(() => (processandoInversaoPauta.value = false));

    loadExtraPauta()
      .catch((error) => msg.showError(error))
      .finally(() => (processandoExtraPauta.value = false));
  };

  const loadOrdemTrabalho = async (): Promise<void> => {
    processandoInversaoOrdemTrabalho.value = true;

    const ordemTrabalhoDTO = await ProcedimentalService.loadOrdemTrabalho(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? '',
      roteiroEmEdicao.roteiro.uuid ?? ''
    );

    roteiroEmEdicao.setOrdemTrabalho(ordemTrabalhoDTO);
  };

  const loadInversaoPauta = async (): Promise<void> => {
    processandoInversaoPauta.value = true;
    const inversoesdePauta = await ProcedimentalService.loadInversaoPauta(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? ''
    );
    roteiroEmEdicao.setTextoInversaoPauta(inversoesdePauta);
    const pautaInvertida = await ProcedimentalService.obterPautaInvertida(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? ''
    );
    roteiroEmEdicao.inverterPauta(pautaInvertida);
  };

  const loadExtraPauta = async (): Promise<void> => {
    processandoExtraPauta.value = true;

    const extraPauta = await ProcedimentalService.obterRpdExtraPauta(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? '',
      roteiroEmEdicao.roteiro.uuid ?? ''
    );

    roteiroEmEdicao.setExtraPauta(extraPauta);
  };

  return {
    processandoInversaoPauta,
    processandoInversaoOrdemTrabalho,
    processandoExtraPauta,
    obterProcedimentaisComissoes,
  };
}
