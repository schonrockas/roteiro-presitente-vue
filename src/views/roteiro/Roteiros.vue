<script setup lang="ts">
import {onMounted, ref, watch} from 'vue';
import VueDatePicker from '@vuepic/vue-datepicker';
import {BTable, TableFieldRaw, useModalController} from 'bootstrap-vue-next';
import {useRouter} from 'vue-router';
import {useCustomToast} from '../../utils/messageToast';
import roteiroService from './service/roteiroService';
import {tratarErroPadrao} from '@/plugins/axios';
import {RoteiroItemGrid} from './types';
import {useUsuarioStore} from '@/models/usuario/services/UseUsuarioStore';
import {storeToRefs} from 'pinia';
import {CategoriaOrgao} from './domain/roteiro';

const dataSelecionada = ref<Date | null>(null);
const roteiros = ref<RoteiroItemGrid[]>([]);
const router = useRouter();
const {showSuccess, showError} = useCustomToast();

const camposTabela: Exclude<TableFieldRaw<RoteiroItemGrid>, string>[] = [
  {key: 'dataCriacao', label: 'Data', sortable: true},
  {key: 'apelido', label: 'Apelido', sortable: false},
  {key: 'codigoReuniao', label: 'Código Reunião', sortable: false},
  {key: 'codigoOrgao', label: 'Código Órgão', sortable: false},
  {key: 'tipoCancelamento', label: 'Tipo de Finalização', sortable: false},
  {key: 'acao', label: 'Ação', sortable: false},
];

const {confirm} = useModalController();
const buscandoDados = ref(false);
const textoBuscaApelido = ref<string>('');

const {usuarioLogado} = storeToRefs(useUsuarioStore());

const semParametrosSelecionados = (): boolean =>
  dataSelecionada.value === null && !textoBuscaApelido.value;

watch(
  () => usuarioLogado.value?.perfilAtivo,
  () => {
    if (!semParametrosSelecionados()){
      buscarDados();
    } else{
      buscarDados(10);
    }
  }
);

async function buscarDados(limite?: number): Promise<void> {
  console.log(limite, "Limite")  
  if (semParametrosSelecionados() && isNaN(Number(limite))) {
    showError('Nenhum parâmetro selecionado!');
    return;
  }

  try {
    buscandoDados.value = true;

    const dataParam = dataSelecionada.value
      ? dataSelecionada.value.toISOString()
      : '';

    if (usuarioLogado.value === null || usuarioLogado.value === undefined) {
      showError('Erro ao obter usuário logado');
      return;
    }

    roteiros.value = (await roteiroService.getRoteirosSalvos(
      [usuarioLogado.value.getPerfilAtivo()],
      dataParam,
      textoBuscaApelido.value,
      usuarioLogado.value.getPerfilAtivo() == CategoriaOrgao.ComissaoTemporaria,
      isNaN(Number(limite)) ? undefined : limite
    )) as RoteiroItemGrid[];
  } catch (error) {
    showError(tratarErroPadrao(error));
  } finally {
    buscandoDados.value = false;
  }
}

const voltar = (): void => {
  router.push('/');
};

const duplicarRoteiro = async (codRoteiroPresidente: string): Promise<void> => {
  try {
    await roteiroService.duplicarRoteiro(codRoteiroPresidente);
    showSuccess('Roteiro duplicado com sucesso!');
    buscarDados();
  } catch (error) {
    showError(tratarErroPadrao(error));
  }
};

const abrirRoteiro = async (codRoteiroPresidente: string): Promise<void> => {
  router.push(`/${codRoteiroPresidente}`);
};

const excluirRoteiro = async (codRoteiroPresidente: string): Promise<void> => {
  try {
    const confirmaExclusao = await confirm?.({
      props: {
        title: 'Exclusão de Roteiro',
        body: 'Tem certeza que deseja excluir o roteiro selecionado?',
      },
    });
    if (confirmaExclusao) {
      await roteiroService.excluirRoteiro(codRoteiroPresidente);
      showSuccess('Roteiro excluído com sucesso!');
      buscarDados();
    }
  } catch (error) {
    showError(tratarErroPadrao(error));
    console.error('Erro ao excluir:', error);
  }
};

const buscarUltimosRoteiros = async (): Promise<void> => {
  try {
    buscandoDados.value = true;

    if (!usuarioLogado.value) {
      showError('Erro ao obter usuário logado');
      return;
    }

    roteiros.value = await roteiroService.getRoteirosSalvos(
      [usuarioLogado.value.getPerfilAtivo()],
      '',
      '',
      usuarioLogado.value.getPerfilAtivo() === CategoriaOrgao.ComissaoTemporaria,
      10 
    );
  } catch (error) {
    showError(tratarErroPadrao(error));
  } finally {
    buscandoDados.value = false;
  }
};
onMounted(() => {
  buscarUltimosRoteiros();
});
</script>

<template>
  <b-container>
    <BForm
      class="mt-3 needs-validation"
      @submit.prevent="buscarDados"
    >
      <div class="row">
        <div class="col-md-3">
          <BFormInput
            v-model="textoBuscaApelido"
            placeholder="Buscar por Apelido"
            type="search"
          />
        </div>

        <div class="col-md-4">
          <VueDatePicker
            v-model="dataSelecionada"
            :enable-time-picker="false"
            placeholder="Selecione a data desejada."
            format="dd/MM/yyyy"
          />

          <div class="invalid-feedback">Selecione uma data.</div>
        </div>
        <div class="col-md-3">
          <BButton
            class="btn btn-success"
            type="submit"
          >
            Pesquisar
          </BButton>
        </div>
      </div>
    </BForm>
    <div class="row px-2 overflow-y-auto listagem">
      <BTable
        :fields="camposTabela"
        :items="roteiros"
        class="table"
        :busy="buscandoDados"
        busyLoadingText="Buscando roteiros ..."
        :showEmpty="true"
      >
        <template #empty>
          <div class="text-center">
            <p class="mt-2">Nenhum roteiro encontrado.</p>
          </div>
        </template>
        <template #cell(acao)="data">
          <BButton
            variant="link"
            class="rounded-pill p-0 px-1 me-3"
            @click="abrirRoteiro(data.item.codRoteiroPresidente)"
          >
            <font-awesome-icon
              :icon="['fa', 'up-right-from-square']"
              alt="Abrir roteiro"
              title="Abrir"
              style="color: #007bff"
            />
          </BButton>
          <BButton
            variant="link"
            class="rounded-pill p-0 me-3"
            @click="duplicarRoteiro(data.item.codRoteiroPresidente)"
          >
            <font-awesome-icon
              :icon="['fa', 'copy']"
              alt="Botão duplicar roteiro"
              title="Duplicar"
              style="color: #38945b"
            />
          </BButton>
          <BButton
            variant="link"
            class="rounded-pill p-0"
            @click="excluirRoteiro(data.item.codRoteiroPresidente)"
          >
            <font-awesome-icon
              :icon="['fas', 'trash-can']"
              alt="Excluir roteiro"
              title="Excluir"
              style="color: #dc3505"
            />
          </BButton>
        </template>
      </BTable>
    </div>
    <div class="menu-rodape">
      <div class="menu-grid">
        <button
          class="menu-button btn-primary"
          @click="voltar"
        >
          Voltar
        </button>
      </div>
    </div>
  </b-container>
</template>

<style scoped>
.rounded-pill {
  border-radius: 10px;
}

.listagem {
  min-height: 100px;
  max-height: 400px;
}
</style>
