import {ref, computed, Ref, ComputedRef} from 'vue';
import {useRouter} from 'vue-router';
import axios from '@/plugins/axios';
import {tratarErroPadrao} from '@/plugins/axios';
import {useCustomToast} from '@/utils/messageToast';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import RoteiroPresidente, {
  CategoriaOrgao,
} from '@/views/roteiro/domain/roteiro';
import {Perfil} from '@/models/usuario/negocio/Usuario';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import roteiroService from '../service/roteiroService';

export function useRoteiroManagement(codRoteiroPresidente?: string): {
  roteiroEmEdicao: RoteiroPresidente;
  processandoObterRoteiro: Ref<boolean>;
  processandoMenuLateral: Ref<boolean>;
  isEdicao: ComputedRef<boolean>;
  obterRoteiroParaEdicao: () => void;
  salvar: (showMessage: boolean, resolve?: () => void) => void;
  obterRoteiroOrgao: () => Promise<void>;
} {
  const store = useRoteiroStore();
  const {roteiroEmEdicao} = store;
  const {salvarRoteiro} = store;

  const router = useRouter();
  const msg = useCustomToast();
  const {usuarioLogado} = useUsuarioStore();

  const processandoObterRoteiro = ref(false);
  const processandoMenuLateral = ref(false);

  const isEdicao = computed(() => {
    return !!codRoteiroPresidente;
  });

  const obterRoteiroParaEdicao = (): void => {
    processandoObterRoteiro.value = true;
    axios
      .get<RoteiroPresidente>(`/v1/roteiros/${codRoteiroPresidente}`)
      .then(({data}) => {
        Object.assign(roteiroEmEdicao, data);
        return data.reuniaoSelecionada;
      })
      .catch((error) => {
        msg.showError(tratarErroPadrao(error));
      })
      .finally(() => (processandoObterRoteiro.value = false));
  };

  const salvar = (showMessage: boolean, resolve?: () => void): void => {
    if (
      usuarioLogado?.getPerfilAtivo() !== Perfil.PLENARIO.id &&
      (roteiroEmEdicao.codOrgao === CategoriaOrgao.Comissao ||
        roteiroEmEdicao.codOrgao === CategoriaOrgao.ComissaoTemporaria)
    ) {
      msg.showError('Você deve selecionar uma comissão antes de salvar!');
      return;
    }
    processandoMenuLateral.value = true;
    salvarRoteiro()
      .then((data) => {
        if (!isEdicao.value) {
          router.push(`/${data}`);
        }
        if (showMessage) {
          msg.showSuccess('Roteiro salvo com sucesso');
        }
        resolve?.();
      })
      .catch((error) => {
        msg.showError(tratarErroPadrao(error));
      })
      .finally(() => {
        processandoMenuLateral.value = false;
      });
  };

  const obterRoteiroOrgao = async (): Promise<void> => {
    if (!usuarioLogado) return;
    try {
      processandoObterRoteiro.value = true;
      const data = await roteiroService.obterRoteiroOrgao(
        usuarioLogado.getPerfilAtivo()
      );
      store.$reset();
      Object.assign(roteiroEmEdicao, data);
    } catch (error) {
      msg.showError(tratarErroPadrao(error));
    } finally {
      processandoObterRoteiro.value = false;
    }
  };

  return {
    roteiroEmEdicao,
    processandoObterRoteiro,
    processandoMenuLateral,
    isEdicao,
    obterRoteiroParaEdicao,
    salvar,
    obterRoteiroOrgao,
  };
}
