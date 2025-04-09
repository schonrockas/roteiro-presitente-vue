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

    // Criar os promises para serem executados em paralelo
    const inversaoPautaPromise = ProcedimentalService.loadInversaoPauta(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? ''
    );

    const pautaInvertidaPromise = ProcedimentalService.obterPautaInvertida(
      roteiroEmEdicao.reuniaoSelecionada?.value ?? ''
    );

    // Executar ambas requisições em paralelo e obter resultados
    const [inversaoPautaResult, pautaInvertidaResult] =
      await Promise.allSettled([inversaoPautaPromise, pautaInvertidaPromise]);

    // Tratar o resultado da inversão de pauta
    if (inversaoPautaResult.status === 'fulfilled') {
      roteiroEmEdicao.setTextoInversaoPauta(inversaoPautaResult.value);
    } else {
      // Registrar erro, mas continuar a execução
      console.error(
        'Erro ao carregar inversões de pauta:',
        inversaoPautaResult.reason
      );
      msg.showError(inversaoPautaResult.reason);
    }

    // Tratar o resultado da pauta invertida
    if (pautaInvertidaResult.status === 'fulfilled') {
      roteiroEmEdicao.inverterPauta(pautaInvertidaResult.value);
    } else {
      // Registrar erro, mas continuar a execução
      console.error(
        'Erro ao carregar pauta invertida:',
        pautaInvertidaResult.reason
      );
      msg.showError(pautaInvertidaResult.reason);
    }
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
