<script setup lang="ts">
import SlideIndicator from '@/components/SlideIndicator.vue';
import { useHandleApresentacao } from '@/composables/useHandleApresentacao';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import { BButton, BModal } from 'bootstrap-vue-next';
import { ref, watch } from 'vue';
import CloseIcon from 'vue-material-design-icons/Close.vue';
import CopyIcon from 'vue-material-design-icons/ContentCopy.vue';
import SaveIcon from 'vue-material-design-icons/ContentSave.vue';
import PdfIcon from 'vue-material-design-icons/FilePdfBox.vue';
import ReloadIcon from 'vue-material-design-icons/Reload.vue';
import ShareIcon from 'vue-material-design-icons/ShareVariant.vue';
import 'vue-pdf-embed/dist/styles/annotationLayer.css';
import 'vue-pdf-embed/dist/styles/textLayer.css';
import { generatePDF } from '../views/pdf/gerarPdf';

export interface MenuRoteiroProps {
    processando?: boolean;
    roteiroEmEdicao: RoteiroPresidente;
}

const props = withDefaults(defineProps<MenuRoteiroProps>(), {
    processando: false,
});

const mostrarModalPDF = ref(false);

const onGeneratePDF = (): void => {
    mostrarModalPDF.value = true;
};

const gerarPDFComOpcoes = (secoesCorreidas: boolean): void => {
    generatePDF(props.roteiroEmEdicao, secoesCorreidas);
    mostrarModalPDF.value = false;
};

const emit = defineEmits([
    'salvar',
    'gerarPdf',
    'atualizarOrdemDia',
    'atualizarOradores',
]);

const mostrarLinkCompartilhar = ref(false);
const copiado = ref(false);

const linkApresentacao = ref('');

const abrirLinkEmNovaAba = (): void => {
    window.open(linkApresentacao.value, '_blank');
};

const abrirCampoCompartilhar = (): void => {
    linkApresentacao.value = `${window.location.origin}/apresentacao/${props.roteiroEmEdicao.codRoteiroPresidente}`;
    mostrarLinkCompartilhar.value = !mostrarLinkCompartilhar.value;
    abrirLinkEmNovaAba();
};

const copiarLink = (): void => {
    navigator.clipboard
        .writeText(linkApresentacao.value)
        .then(() => {
            copiado.value = true;
            setTimeout(() => {
                copiado.value = false;
                mostrarLinkCompartilhar.value = false;
            }, 5000);
        })
        .catch((err) => {
            console.error('Erro ao copiar o link: ', err);
        });
};
const fecharCampoCompartilhar = (): void => {
    mostrarLinkCompartilhar.value = false;
};

const { isApresentando, slidesEmApresentacao, proximoSlide, voltarSlide } =
    useHandleApresentacao(props.roteiroEmEdicao);

// Função para lidar com eventos de teclado
const handleKeyDown = (event: KeyboardEvent): void => {
    if (!isApresentando.value || !slidesEmApresentacao) return; // Só funciona se estiver apresentando

    if (event.key === 'ArrowLeft') {
        voltarSlide();
    } else if (event.key === 'ArrowRight') {
        proximoSlide();
    }
};

watch(isApresentando, (newVal) => {
    if (newVal) {
        window.addEventListener('keydown', handleKeyDown);
    } else {
        window.removeEventListener('keydown', handleKeyDown);
    }
});
</script>

<template>
    <div class="menu-rodape">
        <div class="menu-grid" :class="{ 'has-slide-indicator': isApresentando && slidesEmApresentacao }">
            <SlideIndicator v-if="isApresentando && slidesEmApresentacao"
                :current-slide="slidesEmApresentacao.slideAtual" :total-slides="slidesEmApresentacao.totalSlides"
                @voltar="voltarSlide" @proximo="proximoSlide" />

            <div class="menu-buttons-group">
                <button type="button" :disabled="processando" class="menu-button btn-success"
                    @click="() => emit('salvar')">
                    <SaveIcon v-if="!processando" :size="20" />
                    <BSpinner v-else small />
                    Salvar
                </button>

                <button v-if="
                    roteiroEmEdicao.codRoteiroPresidente &&
                    roteiroEmEdicao.reuniaoSelecionada
                " type="button" :disabled="processando" class="menu-button btn-secondary" @click="emit('atualizarOrdemDia')">
                    <ReloadIcon v-if="!processando" :size="20" />
                    <BSpinner v-else small />
                    Ordem do Dia
                </button>

                <button v-if="
                    roteiroEmEdicao.codRoteiroPresidente &&
                    roteiroEmEdicao.reuniaoSelecionada
                " type="button" :disabled="processando" class="menu-button btn-secondary" @click="emit('atualizarOradores')">
                    <ReloadIcon v-if="!processando" :size="20" />
                    <BSpinner v-else small />
                    Oradores
                </button>

                <button v-if="roteiroEmEdicao.codRoteiroPresidente" type="button" class="menu-button btn-light"
                    @click="abrirCampoCompartilhar">
                    <ShareIcon :size="20" />
                    Apresentar
                </button>

                <button type="button" class="menu-button btn-danger" @click="onGeneratePDF">
                    <PdfIcon :size="20" />
                    <BSpinner v-if="processando" small />
                    Gerar PDF
                </button>
            </div>
        </div>

        <div v-if="mostrarLinkCompartilhar" class="link-container">
            <div class="input-group">
                <input type="text" class="form-control" :value="linkApresentacao" readonly>
                <button class="btn btn-outline-secondary" title="Copiar Link" @click="copiarLink">
                    <CopyIcon :size="20" />
                </button>
                <button class="btn btn-outline-secondary" title="Fechar" @click="fecharCampoCompartilhar">
                    <CloseIcon :size="20" />
                </button>
            </div>
            <small v-if="copiado" class="text-success mt-2">
                Link copiado para a área de transferência
            </small>
        </div>

        <!-- Modal para opções de PDF -->
        <BModal v-model="mostrarModalPDF" title="Opções de Geração do PDF" centered hide-footer>
            <div class="mb-3">
                <p>Como você deseja gerar o PDF?</p>
            </div>

            <div class="d-grid gap-2">
                <BButton variant="outline-primary" @click="gerarPDFComOpcoes(false)">
                    <i class="fas fa-file-alt me-2" />
                    Uma seção por página
                    <small class="d-block text-muted">Cada seção inicia em uma nova página</small>
                </BButton>

                <BButton variant="outline-primary" @click="gerarPDFComOpcoes(true)">
                    <i class="fas fa-stream me-2" />
                    Seções corridas
                    <small class="d-block text-muted">Todas as seções em sequência, sem quebra de página</small>
                </BButton>
            </div>

            <div class="mt-3 text-center">
                <BButton variant="secondary" size="sm" @click="mostrarModalPDF = false">
                    Cancelar
                </BButton>
            </div>
        </BModal>
    </div>
</template>
