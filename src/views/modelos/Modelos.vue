<script setup lang="ts">
import {computed, onUnmounted, ref, watch} from 'vue';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {useCustomToast} from '@/utils/messageToast';
import CopyIcon from 'vue-material-design-icons/ContentCopy.vue';
import TiposModelosSelect from '@/views/modelos/TiposModelosSelect.vue';
import {
  BButton,
  BFormGroup,
  BFormInput,
  BTable,
  BTooltip,
  useModalController,
} from 'bootstrap-vue-next';
import {useModeloStore} from '@/stores/useModeloStore';
import RoteiroProposicaoForm from '@/views/ordemDia/RoteiroProposicaoForm.vue';
import {RoteiroProposicao} from '@/views/ordemDia/types/Proposicao';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {useTipoModeloOptions} from '@/composables/useTipoModeloOptions';
import CustomProcedimentais from './CustomProcedimentais.vue';
import {storeToRefs} from 'pinia';

const processando = ref(false);

const {roteiroProposicao, $reset} = useModeloStore();

const msg = useCustomToast();

const tipoProposicaoSelecionada = ref<SelectOption | null>(null);

const {usuarioLogado} = storeToRefs(useUsuarioStore());

const obterModeloRoteiro = async (): Promise<void> => {
  try {
    processando.value = true;
    const {data} = await axios.get<RoteiroProposicao>(
      `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/tipoProposicao/${tipoProposicaoSelecionada.value}`
    );
    Object.assign(roteiroProposicao, data);
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  } finally {
    processando.value = false;
  }
};

const salvarModelo = async (): Promise<void> => {
  try {
    processando.value = true;
    await axios.post(
      `/v1/modelo/orgao/${usuarioLogado.value?.getPerfilAtivo()}/tipoProposicao/${tipoProposicaoSelecionada.value}`,
      roteiroProposicao
    );
    msg.showSuccess('Modelo salvo com sucesso.');
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    processando.value = false;
  }
};

const currentYear = new Date().getFullYear();

const placeholdersInfo = ref([
  {
    placeholder: '${numeroProposicao}',
    description: 'Será substituído pelo Número da proposição',
    examples: '123 \n 456 \n 789',
  },
  {
    placeholder: '${anoProposicao}',
    description: 'Será substituído pelo Ano da proposição',
    examples: `${currentYear}\n ${currentYear - 1}\n ${currentYear - 2}`
  },
  {
    placeholder: '${turno}',
    description: 'Será substituído pelo Turno da proposição',
    examples: `TURNO ÚNICO \n1º TURNO\n 2º TURNO`
  },
  {
    placeholder: '${fase}',
    description: 'Será substituído pelo Fase da subsessão',
    examples: 'DISCUSSÃO \n '
  },
  {
    placeholder: '${regimeTramitacao}',
    description: 'Será substituído pelo Regime da Tramitação da sessão',
    examples: `TURNO ÚNICO \nURGÊNCIA (ART. 155, RICD) \n URGÊNCIA (ART. 151, I "J", RICD)`
  },
  {
    placeholder: '${ementa}',
    description: 'Será substituído pela Ementa da proposição',
    examples: `REQUERIMENTO DE URGÊNCIA ART. 155 - PL 1/${currentYear} \n\n INSTITUI O DIA NACIONAL DAS DEFENSORAS E DEFENSORES DE DIREITOS HUMANOS. \n\n TIPIFICA O CRIME TENTADO DE INVASÃO DE DOMICÍLIO COM FINS DE SUBTRAÇÃO NA MODALIDADE DE TENTATIVA DE ROUBO.`
  },
  {
    placeholder: '${nomeProposicaoResumido}',
    description: 'Será substituído pelo nome resumido da proposição',
    examples: `MPV 1/${currentYear} \n REQ 2/${currentYear - 1} \n PL 3/${currentYear - 1}`
  },
  {
    placeholder: '${nomeProposicaoExtenso}',
    description: 'Será substituído pelo nome por extenso da proposição',
    examples: `REQUERIMENTO DE URGÊNCIA (ART. 155 DO RICD) Nº 1/${currentYear} \n\n PROJETO DE LEI Nº 2/${currentYear - 1} \n\n PROJETO DE LEI COMPLEMENTAR Nº 3/${currentYear - 2}`
  },
  {
    placeholder: '${tipoProposicao}',
    description: 'Será substituído pelo tipo da proposição',
    examples: 'PROJETO DE LEI \n\n REQUERIMENTO DE URGÊNCIA \n\n  PROJETO DE DECRETO LEGISLATIVO DE ACORDOS'
  },
  {
    placeholder: '${nomeAutor}',
    description: 'Será substituído pelo Nome do autor',
    examples: 'FULANO DE TAL \n CICLANO DE TAL \n BELTRANO DE TAL'
  },
  {
    placeholder: '${prefixoAutor}',
    description: 'Será substituído pelo Prefixo do autor',
    examples: 'DO SR. \n DA SRA. \n DE'
  },
  {
    placeholder: '${relator}',
    description: 'Será substituído pelo nome - partido do Relator.',
    examples: 'AUTOR (SP - UNIÃO) \n AUTOR (CE - PT ) \n AUTOR (MA - PP )'
  },
]);

const showFormTipoModelo = ref(false);
const salvandoTipoModelo = ref(false);

const validacaoSigla = computed(
  () => tipoModelo.value.sigla.length > 0 && tipoModelo.value.sigla.length <= 10
);

const feedbackSigla = computed(() => {
  if (tipoModelo.value.sigla.length === 0) {
    return 'Sigla é obrigatória';
  }
  if (tipoModelo.value.sigla.length > 10) {
    return 'Sigla deve ter no máximo 10 caracteres';
  }
  return '';
});

const validacaoDescricao = computed(
  () => tipoModelo.value.descricao.length <= 50
);

export type TipoModelo = {
  sigla: string;
  descricao: string;
};
const tipoModelo = ref<TipoModelo>({sigla: '', descricao: ''});

const {tipoModeloOptions, atualizarTiposModelo} = useTipoModeloOptions();

const salvarTipoModelo = async (): Promise<void> => {
  if (!validacaoSigla.value || !validacaoDescricao.value) {
    msg.showError('Verifique os campos obrigatórios.');
    return;
  }
  try {
    salvandoTipoModelo.value = true;
    await axios.post(`/v1/modelo/orgao/tipoModeloRoteiro`, tipoModelo.value);
    await atualizarTiposModelo();
    tipoModelo.value = {sigla: '', descricao: ''};
    showFormTipoModelo.value = false;
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    salvandoTipoModelo.value = false;
  }
};

const {confirm} = useModalController();

const deletarTipoSelecionado = async (): Promise<void> => {
  try {
    const deveDeletar = await confirm?.({
      props: {
        title: 'Deletar tipo de modelo',
        body: 'Tem certeza que deseja deletar o tipo de modelo selecionado?',
      },
    });
    if (deveDeletar) {
      salvandoTipoModelo.value = true;
      await axios.delete(
        `/v1/modelo/orgao/tipoModeloRoteiro/${tipoProposicaoSelecionada.value}`
      );
      await atualizarTiposModelo();
      tipoProposicaoSelecionada.value = null;
      $reset();
      msg.showSuccess('Tipo modelo deletado com sucesso.');
    }
  } catch (e) {
    msg.showError(tratarErroPadrao(e));
  } finally {
    salvandoTipoModelo.value = false;
  }
};

watch(
  () => usuarioLogado.value?.getPerfilAtivo(),
  () => {
    if (tipoProposicaoSelecionada.value) {
      obterModeloRoteiro();
    }
  }
);

onUnmounted(() => {
  $reset();
});


const copiado = ref<string | null>(null);

const copiarTexto = (texto: string): void => {
  navigator.clipboard.writeText(texto).then(() => {
    copiado.value = texto;
    setTimeout(() => {
      copiado.value = null;
    }, 3000);
  }).catch(() => {
    msg.showError('Erro ao copiar texto.');
  });
};

</script>

<template>
  <div
    v-if="usuarioLogado"
    class="row overflow-y-auto menu-items mb-5"
  >
    <div class="mt-4">
      <h2>
        {{
          `Cadastrar / Editar Modelos (${usuarioLogado.getPerfilAtivoLabel()})`
        }}
      </h2>
      <div class="row mt-4">
        <div class="col-4">
          <BFormGroup
            id="tipo-modelo-group"
            label="Tipo Proposição:"
          >
            <TiposModelosSelect
              ref="modelosSelect"
              :opcoes-tipo-modelo="tipoModeloOptions"
              v-model="tipoProposicaoSelecionada"
              @change="obterModeloRoteiro"
            />
          </BFormGroup>
        </div>
        <div class="col-4 mt-4 py-1">
          <BButton
            id="salvarTipoBtn"
            variant="success"
            :disabled="salvandoTipoModelo"
            title="Cadastrar tipo de modelo"
            @click="() => (showFormTipoModelo = !showFormTipoModelo)"
          >
            <font-awesome-icon
              v-if="!showFormTipoModelo"
              :icon="['fas', 'plus']"
            />
            <font-awesome-icon
              v-else
              :icon="['fas', 'minus']"
            />
          </BButton>
          <BButton
            v-if="tipoProposicaoSelecionada"
            id="removeTipoBtn"
            class="ml-2"
            variant="danger"
            :disabled="salvandoTipoModelo"
            title="Deletar modelo selecionado"
            @click="deletarTipoSelecionado"
          >
            <font-awesome-icon :icon="['fas', 'trash-can']" />
          </BButton>
        </div>
      </div>
      <div
        v-if="showFormTipoModelo"
        class="row mt-2"
      >
        <div class="col-2">
          <BFormGroup
            id="sigla-group"
            description="Sigla do tipo de modelo"
            label="Sigla"
            label-for="sigla"
            :invalid-feedback="feedbackSigla"
            :state="validacaoSigla"
          >
            <BFormInput
              id="sigla"
              v-model="tipoModelo.sigla"
              type="text"
              class="form-control"
              :state="validacaoSigla"
            />
          </BFormGroup>
        </div>
        <div class="col-2">
          <BFormGroup
            id="descricao-group"
            description="Descrição do tipo (opcional)"
            label="Descrição"
            label-for="descricao"
          >
            <BFormInput
              id="descricao"
              v-model="tipoModelo.descricao"
              type="text"
              class="form-control"
            />
          </BFormGroup>
        </div>
        <div class="col-2 mt-4 p-2">
          <BButton
            variant="success"
            title="Salvar tipo de modelo"
            :disabled="salvandoTipoModelo"
            @click="salvarTipoModelo"
          >
            Salvar
          </BButton>
        </div>
      </div>
    </div>
    <div
      v-if="processando"
      class="d-flex justify-content-center mt-4"
    >
      <BFormInput variant="success" />
    </div>
    <div
      v-if="roteiroProposicao.isVisivel && !processando"
      class="mt-4"
    >
      <div class="row">
        <div class="col-4">
          <font-awesome-icon
            id="tooltip-icon"
            :icon="['fas', 'circle-question']"
          />
          <BTooltip
            show
            target="tooltip-icon"
            placement="right"
          >
            <template #title>
              <div>
                <p>
                  Pra que as informações das proposições sejam substituídas
                  dinamicamente os seguintes placeholders devem ser utilizados:
                </p>
              </div>
            </template>
          </BTooltip>
        </div>
      </div>
      <div class="row">
        <div class="col-4">
          <BTable
            striped
            :items="placeholdersInfo"
            :fields="[
              {key: 'placeholder', label: 'Placeholder'},
              {key: 'description', label: 'Descrição'},
            ]"
          >
            <template #cell(placeholder)="data">
              <div class="tooltip-wrapper">
                <BTooltip
                  :target="'tooltip-icon-' + data.index"
                  placement="top"
                  custom-class="custom-tooltip"
                >
                  <div class="tooltip-content">
                    <span 
                      v-for="(line, index) in data.item.examples.split('\n')" 
                      :key="index"
                    >
                      {{ line }}<br/>
                    </span>
                  </div>
                </BTooltip>
                <div class="placeholder-container">
                  <div class="tooltip-icon-container">
                    <button
                      class="copy-button"
                      @click="copiarTexto(data.value)"
                    >
                      <CopyIcon :size="20" />
                    </button>
                    <span class="placeholder-text">{{ data.value }}</span>
                  </div>
                  <font-awesome-icon
                    :id="'tooltip-icon-' + data.index"
                    :icon="['fas', 'circle-question']"
                    class="tooltip-icon"
                  />                  
                </div>
                <small v-if="copiado === data.value" class="text-success mt-1">
                  Copiado para a área de transferência!
                </small>
              </div>
            </template>
          </BTable>
        </div>
      </div>
      <RoteiroProposicaoForm
        v-model="roteiroProposicao"
        :enable-edit-titulo="true"
        :is-modelo="true"
      >
        <template #procedimental-retirada-pauta>
          <CustomProcedimentais
            label="Espaço para VOTAÇÃO NOMINAL RETIRADA DE PAUTA"
            class="mt-3"
          />
          <CustomProcedimentais
            label="Espaço para Requerimento de RETIRADA DE PAUTA"
            class="mt-1"
          />
        </template>

        <template #procedimental-adiamento-discussao>
          <CustomProcedimentais
            label="Espaço para VOTAÇÃO NOMINAL DE ADIAMENTO DA DISCUSSÃO"
            class="mt-3"
          />
          <CustomProcedimentais
            label="Espaço para Requerimento de ADIAMENTO DA DISCUSSÃO"
            class="mt-1"
          />
        </template>

        <template #oradores-discussao>
          <CustomProcedimentais
            label="Espaço para ORADORES da DISCUSSÃO"
            class="mt-3"
          />
        </template>

        <template #procedimental-encerramento-discussao>
          <CustomProcedimentais
            label="Espaço para VOTAÇÃO NOMINAL DE ENCERRAMENTO DISCUSSAO"
            class="mt-3"
          />
          <CustomProcedimentais
            label="Espaço para Requerimento DE ENCERRAMENTO DISCUSSAO"
            class="mt-1"
          />
        </template>

        <template #procedimental-adiamento-votacao>
          <CustomProcedimentais
            label="Espaço para VOTAÇÃO NOMINAL DE ADIAMENTO DA VOTAÇÃO"
            class="mt-3"
          />
          <CustomProcedimentais
            label="Espaço para Requerimento de ADIAMENTO DA VOTAÇÃO"
            class="mt-1"
          />
        </template>
        <template #oradores-encaminhamento>
          <CustomProcedimentais
            label="Espaço para ORADORES do ENCAMINHAMENTO"
            class="mt-3"
          />
        </template>
        <template #procedimental-votacao-nominal>
          <CustomProcedimentais
            label="Espaço para Requerimento de VOTAÇÃO NOMINAL"
            class="mt-3"
          />
        </template>
        <template #procedimental-votacao-nominal-destaques>
          <CustomProcedimentais
            label="Espaço para VOTAÇÃO NOMINAL DE DESTAQUE"
            class="mt-3"
          />
        </template>
        <template #procedimental-destaques>
          <CustomProcedimentais
            label="Espaço para PROCEDIMENTAIS DE DESTAQUE"
            class="mt-1"
          />
        </template>
        <template #procedimental-quebra-intersticio>
          <CustomProcedimentais
            label="Espaço para PROCEDIMENTAIS DE QUEBRA DE INTERSTICIO"
            class="mt-1"
          />
        </template>
      </RoteiroProposicaoForm>
      <div class="floating-bar">
        <button
          class="btn btn-primary"
          @click="salvarModelo"
        >
          Salvar
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.button-container {
  display: flex;
  justify-content: left;
  bottom: 10px;
  width: 100%;
}

.floating-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 1200px;
  background-color: white;
  box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  padding: 10px 20px;
  z-index: 1000;
}

.button-container {
  display: flex;
  justify-content: left;
  bottom: 10px;
  width: 100%;
}

.menu-items {
  margin-left: 5px;
  padding-bottom: 100px;
}
.tooltip-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start; /* Alinha à esquerda */
  position: relative;
}

.placeholder-container {
  display: flex;
  align-items: center;
  justify-content: space-between; /* Distribui o espaço entre os elementos */
  width: 100%; /* Garante que o container ocupe toda a largura disponível */
}

.tooltip-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: relative;
}



.tooltip-icon-container {
  display: flex;
  align-items: center;
  gap: 5px;
}

.tooltip-icon {
  font-size: 14px;
  cursor: pointer;
}

.custom-tooltip {
  position: absolute;
  bottom: 100%;
  left: 0; 
  transform: translateY(-4px); 
  white-space: pre-line;
  background: #fff;
  color: #333;
  padding: 6px 10px;
  border-radius: 5px;
  box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.2);
  max-width: 250px;
  text-align: left;
}

.tooltip-content {
  display: block;
}

.copy-button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #007bff;
  padding: 0;
  margin-left: auto;
}

.copy-button:hover {
  color: #0056b3;
}
small.text-success {
  display: block;
  font-size: 12px;
  text-align: right; 
}
</style>
