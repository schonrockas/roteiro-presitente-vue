import {SelectOption} from '@/components/AutocompleteAsync.vue';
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
  obterModeloRoteiro: (codTipoReuniao?: number | null) => Promise<void>;
  salvar: (codTipoReuniao: number) => Promise<void>;
  obterTiposReuniao: () => Promise<SelectOption[]>;
  tipoReuniaoSelecionada: Ref<number | null>;
  tiposReuniao: Ref<SelectOption[]>;
} => {
  const msg = useCustomToast();

  const {usuarioLogado} = storeToRefs(useUsuarioStore());

  const processando = ref(false);

  const tipoReuniaoSelecionada = ref<number | null>(null);

  const tiposReuniao = ref<SelectOption[]>([]);

  const obterModeloRoteiro = async (
    codTipoReuniao?: number | null
  ): Promise<void> => {
    try {
      processando.value = true;
      const roteiroForm = await roteiroService.obterRoteiroOrgao(
        usuarioLogado.value?.getPerfilAtivo() || CategoriaOrgao.Plenario,
        codTipoReuniao
      );

      roteiroModelo.value = roteiroForm.roteiro;
    } catch (e) {
      msg.showError(tratarErroPadrao(e));
    } finally {
      processando.value = false;
    }
  };

  const salvar = async (codTipoReuniao: number): Promise<void> => {
    try {
      processando.value = true;
      await axios.post(
        `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}`,
        roteiroModelo.value,
        {
          params: {
            codTipoReuniao,
          },
        }
      );
      msg.showSuccess('Modelo salvo com sucesso.');
    } catch (e) {
      msg.showError(tratarErroPadrao(e));
    } finally {
      processando.value = false;
    }
  };

  const obterTiposReuniao = async (): Promise<SelectOption[]> => {
    return new Promise((resolve, reject) => {
      axios
        .get(
          `/v1/reunioes/${usuarioLogado.value?.getPerfilAtivo()}/tipoReuniao/selectOptions`
        )
        .then(({data}) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  };

  watch(
    () => usuarioLogado.value?.getPerfilAtivo(),
    async () => {
      tiposReuniao.value = await obterTiposReuniao();
      tipoReuniaoSelecionada.value = null;
    }
  );

  return {
    processando,
    obterModeloRoteiro,
    salvar,
    obterTiposReuniao,
    tipoReuniaoSelecionada,
    tiposReuniao,
  };
};
