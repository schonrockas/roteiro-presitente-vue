<script setup lang="ts">
import { useUsuarioStore } from '@/models/usuario/services/UseUsuarioStore';
import { tratarErroPadrao } from '@/plugins/axios';
import VueDatePicker from '@vuepic/vue-datepicker';
import { BButton, BTable, TableFieldRaw, useModalController } from 'bootstrap-vue-next';
import { storeToRefs } from 'pinia';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useCustomToast } from '../../utils/messageToast';
import { CategoriaOrgao } from './domain/roteiro';
import roteiroService from './service/roteiroService';
import { RoteiroItemGrid } from './types';

const dataSelecionada = ref<Date | null>(null);
const roteiros = ref<RoteiroItemGrid[]>([]);
const router = useRouter();
const { showSuccess, showError } = useCustomToast();
const campoOrdenacao = ref('datRoteiro');
const direcaoOrdenacao = ref<'asc' | 'desc'>('desc');

// Estados para seleção múltipla
const roteirosSelecionados = ref<string[]>([]);

// Computed para verificar se todos os roteiros da página estão selecionados
const selecionarTodos = computed(() => {
    if (roteiros.value.length === 0) return false;
    return roteiros.value.every(roteiro =>
        roteirosSelecionados.value.includes(roteiro.codRoteiroPresidente)
    );
});

const camposTabela: Exclude<TableFieldRaw<RoteiroItemGrid>, string>[] = [
    { key: 'selecionar', label: '', sortable: false, thClass: 'text-center', tdClass: 'text-center' },
    { key: 'dataCriacao', label: 'Data', sortable: true },
    { key: 'apelido', label: 'Apelido', sortable: false },
    { key: 'responsavel', label: 'Responsável', sortable: false },
    { key: 'tipoReuniao', label: 'Tipo de Reunião', sortable: false },
    { key: 'acao', label: 'Ação', sortable: false },
];

const { confirm } = useModalController();
const buscandoDados = ref(false);
const textoBuscaApelido = ref<string>('');
const paginaAtual = ref(1);
const totalRoteiros = ref(0);
const porPagina = 10;
const ignorarWatchPagina = ref(false);
const { usuarioLogado } = storeToRefs(useUsuarioStore());

watch(paginaAtual, () => {
    if (!ignorarWatchPagina.value) {
        const offset = (paginaAtual.value - 1) * porPagina;
        buscarDados(offset);
    }
});

watch(
    () => usuarioLogado.value?.perfilAtivo,
    async () => {
        ignorarWatchPagina.value = true;
        paginaAtual.value = 1;
        await nextTick();
        buscarDados(0);
        ignorarWatchPagina.value = false;
    }
);

function pesquisar(): void {
    paginaAtual.value = 1;
    buscarDados(0);
}

async function buscarDados(offset?: number): Promise<void> {
    try {
        buscandoDados.value = true;

        const dataParam = dataSelecionada.value
            ? dataSelecionada.value.toISOString()
            : '';

        const apelidoParam = textoBuscaApelido.value || '';
        const usarFiltros =
            dataSelecionada.value !== null || textoBuscaApelido.value.trim() !== '';

        if (!usarFiltros && offset === undefined) {
            offset = 0; // garante que sempre haja paginação válida
        }

        if (!usuarioLogado.value) {
            showError('Erro ao obter usuário logado');
            return;
        }

        const response = await roteiroService.getRoteirosPaginados(
            {
                codOrgaos: [usuarioLogado.value.getPerfilAtivo()],
                data: dataParam,
                apelido: apelidoParam,
                fromComissoesTemporarias: usuarioLogado.value.getPerfilAtivo() === CategoriaOrgao.ComissaoTemporaria,
                limit: porPagina,
                offset: offset ?? 0,
                sort: campoOrdenacao.value,
                direction: direcaoOrdenacao.value
            }
        );

        roteiros.value = response.content;
        totalRoteiros.value = response.totalElements;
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

onMounted(() => {
    const offset = (paginaAtual.value - 1) * porPagina;
    buscarDados(offset);
});

function aoOrdenar({ key, order }: { key: string; order: 'asc' | 'desc' | null }): void {
    if (key && order) {
        campoOrdenacao.value = key;
        direcaoOrdenacao.value = order;
        paginaAtual.value = 1;
        buscarDados(0);
    }
}

// Funções para seleção múltipla
function toggleSelecionarTodos(valor: boolean): void {
    if (valor) {
        // Selecionar todos os roteiros da página atual
        roteiros.value.forEach(roteiro => {
            if (!roteirosSelecionados.value.includes(roteiro.codRoteiroPresidente)) {
                roteirosSelecionados.value.push(roteiro.codRoteiroPresidente);
            }
        });
    } else {
        // Desselecionar todos os roteiros da página atual
        roteiros.value.forEach(roteiro => {
            const index = roteirosSelecionados.value.indexOf(roteiro.codRoteiroPresidente);
            if (index > -1) {
                roteirosSelecionados.value.splice(index, 1);
            }
        });
    }
}

function toggleSelecionarRoteiro(codRoteiroPresidente: string): void {
    const index = roteirosSelecionados.value.indexOf(codRoteiroPresidente);
    if (index > -1) {
        roteirosSelecionados.value.splice(index, 1);
    } else {
        roteirosSelecionados.value.push(codRoteiroPresidente);
    }
}

function isRoteiroSelecionado(codRoteiroPresidente: string): boolean {
    return roteirosSelecionados.value.includes(codRoteiroPresidente);
}

async function excluirRoteirosSelecionados(): Promise<void> {
    if (roteirosSelecionados.value.length === 0) return;

    try {
        const confirmaExclusao = await confirm?.({
            props: {
                title: 'Exclusão de Roteiros',
                body: `Tem certeza que deseja excluir os ${roteirosSelecionados.value.length} roteiros selecionados?`,
            },
        });

        if (confirmaExclusao) {
            // Excluir roteiros em paralelo
            await Promise.all(
                roteirosSelecionados.value.map(codigo => roteiroService.excluirRoteiro(codigo))
            );

            showSuccess(`${roteirosSelecionados.value.length} roteiro(s) excluído(s) com sucesso!`);

            // Limpar seleção e recarregar dados
            roteirosSelecionados.value = [];
            buscarDados();
        }
    } catch (error) {
        showError(tratarErroPadrao(error));
        console.error('Erro ao excluir roteiros:', error);
    }
}

// Watch para limpar seleções quando os dados mudarem
watch(roteiros, () => {
    roteirosSelecionados.value = [];
});
</script>

<template>
    <b-container>
        <BForm class="mt-3 needs-validation" @submit.prevent="pesquisar">
            <div class="row">
                <div class="col-md-3">
                    <BFormInput v-model="textoBuscaApelido" placeholder="Buscar por Apelido" type="search" />
                </div>

                <div class="col-md-4">
                    <VueDatePicker v-model="dataSelecionada" :enable-time-picker="false"
                        placeholder="Selecione a data desejada" format="dd/MM/yyyy" auto-apply :week-start="0"
                        locale="pt" />

                    <div class="invalid-feedback">
                        Selecione uma data.
                    </div>
                </div>
                <div class="col-md-3">
                    <BButton class="btn btn-success" type="submit">
                        Pesquisar
                    </BButton>
                </div>
            </div>
        </BForm>
        <div class="d-flex justify-content-between align-items-center mt-4 mb-3">
            <h3 class="mb-0">
                Roteiros
            </h3>
            <BButton v-if="roteirosSelecionados.length > 0" variant="danger" @click="excluirRoteirosSelecionados">
                <font-awesome-icon :icon="['fas', 'trash-can']" class="me-2" />
                Excluir Selecionados ({{ roteirosSelecionados.length }})
            </BButton>
        </div>
        <div class="text-center text-muted mt-2">
            Total de registros: {{ totalRoteiros }}
        </div>

        <div class="d-flex flex-column justify-content-between px-2" style="min-height: 50vh;">
            <BTable :fields="camposTabela" :items="roteiros" class="table" :busy="buscandoDados"
                busy-loading-text="Buscando roteiros ..." :show-empty="true" @sort-changed="aoOrdenar">
                <template #empty>
                    <div class="text-center">
                        <p class="mt-2">
                            Nenhum roteiro encontrado.
                        </p>
                    </div>
                </template>

                <template #head(selecionar)>
                    <input type="checkbox" :checked="selecionarTodos" :disabled="roteiros.length === 0"
                        @change="toggleSelecionarTodos(($event.target as HTMLInputElement).checked)">
                </template>

                <template #cell(selecionar)="data">
                    <input type="checkbox" :checked="isRoteiroSelecionado(data.item.codRoteiroPresidente)"
                        @change="toggleSelecionarRoteiro(data.item.codRoteiroPresidente)">
                </template>
                <template #cell(acao)="data">
                    <BButton variant="link" class="rounded-pill p-0 px-1 me-3"
                        @click="abrirRoteiro(data.item.codRoteiroPresidente)">
                        <font-awesome-icon :icon="['fa', 'up-right-from-square']" alt="Abrir roteiro" title="Abrir"
                            style="color: #007bff" />
                    </BButton>
                    <BButton variant="link" class="rounded-pill p-0 me-3"
                        @click="duplicarRoteiro(data.item.codRoteiroPresidente)">
                        <font-awesome-icon :icon="['fa', 'copy']" alt="Botão duplicar roteiro" title="Duplicar"
                            style="color: #38945b" />
                    </BButton>
                    <BButton variant="link" class="rounded-pill p-0"
                        @click="excluirRoteiro(data.item.codRoteiroPresidente)">
                        <font-awesome-icon :icon="['fas', 'trash-can']" alt="Excluir roteiro" title="Excluir"
                            style="color: #dc3505" />
                    </BButton>
                </template>
            </BTable>

            <div class="d-flex flex-column align-items-center mt-3 mb-2">
                <div class="text-muted mb-2">
                    {{ ((paginaAtual - 1) * porPagina) + 1 }}
                    a
                    {{ Math.min(paginaAtual * porPagina, totalRoteiros) }}
                    de {{ totalRoteiros }} registros
                </div>
                <b-pagination v-model="paginaAtual" :total-rows="totalRoteiros" :per-page="porPagina" size="md" />
            </div>
        </div>
        <div class="menu-rodape">
            <div class="menu-grid">
                <button class="menu-button btn-primary" @click="voltar">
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

::v-deep(.pagination) {
    gap: 6px;
}

::v-deep(.page-item) {
    border-radius: 50%;
    overflow: hidden;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
}

::v-deep(.page-link) {
    border: none;
    background-color: transparent;
    color: #333;
    font-weight: 500;
    transition:
        background-color 0.2s,
        color 0.2s;
}

::v-deep(.page-item.active .page-link) {
    background-color: #e0e0e0;
    border-radius: 50%;
    color: #000;
    font-weight: bold;
}

::v-deep(.page-item:hover .page-link) {
    background-color: #f0f0f0;
}
</style>
