<script setup lang="ts">
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import LinkGroup from '@/components/LinkGroup.vue';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import {Roteiro} from '@/views/roteiro/domain/roteiro';
import {Proposicao} from '@/views/ordemDia/types/Proposicao';
import {nextTick, ref, watch, computed, onMounted, onUnmounted, reactive} from 'vue';
import {useScrollToElement} from '@/composables/useScrollToElement';
import {FontAwesomeIcon} from '@fortawesome/vue-fontawesome';
import {faTrash} from '@fortawesome/free-solid-svg-icons';
import ItemProcedimentaisNavegacao from './ItemProcedimentaisNavegacao.vue';
import {useMenuControlStore} from '@/stores/useMenuControlStore';
import OptionsItemMenu from './OptionsItemMenu.vue';
import { SecaoRoteiro } from '@/core/secaoRoteiro';

export interface MenuNavegacaoProps {
  secaoRoteiroEmApresentacao?: string;
}

const props = defineProps<MenuNavegacaoProps>();
const roteiro = defineModel<Roteiro>({required: true});

const emit = defineEmits<{
  (
    event: 'apresentar-secao',
    payload: {uuidSecaoRoteiro: string | undefined}
  ): void;
  (
    event: 'forcar-visibilidade',
    payload: { uuid: string, valor: boolean }
  ): void;
}>();

const {scrollToElement, scrollToElementV2, removerAllHighlightAnimation} =
  useScrollToElement();
const filtroTexto = ref('');
const showList = ref(false);
const selectedProposicao = ref<Proposicao | null>(null);
const isFixed = ref(false);

let observer: IntersectionObserver | null = null;

const mostrarBotaoVoltar = ref(false);
let observerApresentado: IntersectionObserver | null = null;

onMounted(async () => {
  await nextTick();

  // Observador para fixar filtro no topo
  const target = document.querySelector('.scroll-here');
  if (target) {
    observer = new IntersectionObserver(
      ([entry]) => {
        isFixed.value = !entry.isIntersecting;
      },
      {root: null, threshold: 0}
    );
    observer.observe(target);
  }
  // Observador para detectar se a seção apresentada saiu de foco
  watch(
    () => props.secaoRoteiroEmApresentacao,
    async (novoValor) => {
      if (observerApresentado) {
        observerApresentado.disconnect();
        observerApresentado = null;
      }

      if (novoValor) {
        await nextTick();
        const targetApresentado = document.querySelector(
          `[menu-id='${novoValor}']`
        );
        if (targetApresentado) {
          observerApresentado = new IntersectionObserver(
            ([entry]) => {
              mostrarBotaoVoltar.value = !entry.isIntersecting;
            },
            {root: null, threshold: 0}
          );
          observerApresentado.observe(targetApresentado);
        }
      }
    },
    {immediate: true}
  );
});

onUnmounted(() => {
  if (observerApresentado) {
    observerApresentado.disconnect();
  }
});

onUnmounted(() => {
  if (observer) {
    observer.disconnect();
  }
});

watch(filtroTexto, (novoTexto) => {
  showList.value = !!novoTexto;
});

const proposicoesFiltradas = computed(() => {
  const texto = filtroTexto.value.toLowerCase();
  if (!texto) {
    return [];
  }
  return roteiro.value.ordemDia.flatMap((sessao) =>
    sessao.subsessao.flatMap((subsessao) =>
      subsessao.proposicoes.filter((proposicao) =>
        proposicao.tituloFormatado.toLowerCase().includes(texto)
      )
    )
  );
});

async function handleSelect(proposicao: Proposicao): Promise<void> {
  removerAllHighlightAnimation();
  filtroTexto.value = proposicao.tituloFormatado;
  selectedProposicao.value = proposicao;
  showList.value = false;
  await nextTick();
  showList.value = false;
  scrollToElementV2(proposicao.roteiro.uuid, true, true);
}

function handleEnter(): void {
  if (proposicoesFiltradas.value.length > 0) {
    handleSelect(proposicoesFiltradas.value[0]); // Seleciona a primeira proposição filtrada
  }
}

function clearFiltroTexto(): void {
  filtroTexto.value = '';
  selectedProposicao.value = null;
}

watch(
  () => props.secaoRoteiroEmApresentacao,
  async (novoValor) => {
    if (novoValor) {
      await nextTick();
      scrollToElement(`item-${novoValor}`, false);
    }
  }
);
const menuControlStore = useMenuControlStore();

const scrollToApresentando = async (id: string): Promise<void> => {
  const element = document.querySelector(`[menu-id='${id}']`);
  if (element instanceof HTMLElement) {
    await new Promise<void>((resolve) => {
      menuControlStore.openCollapseMenu(id);
      nextTick(() => resolve());
    });
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest',
    });
  }
};

function verificaSeEstaSendoApresentado(
  proposicao: Proposicao,
  uuidAtual: string | undefined
): boolean {
  if (!uuidAtual) return false;

  const uuids: string[] = [];

  if (proposicao.roteiro.ementa?.uuid) {
    uuids.push(proposicao.roteiro.ementa.uuid);
  }

  const secoesAvulsas = proposicao.roteiro.secoesAvulsas ?? {};
  for (const lista of Object.values(secoesAvulsas)) {
    for (const secao of lista) {
      uuids.push(secao.uuid);
    }
  }

  return uuids.includes(uuidAtual);
}
//preciso q ele nasca com false
const visibilidadeForcada = reactive<Record<string, { valor: boolean, version: number }>>({});

function handleOrdemPai(uuid: string, valor: boolean): void {
  const atual = visibilidadeForcada[uuid];

  if (!atual) {
    visibilidadeForcada[uuid] = { valor, version: 0 };
  } else {
    visibilidadeForcada[uuid].valor = valor;
    visibilidadeForcada[uuid].version++; // força mudança mesmo se valor for igual
  }
}


function getPrimeiraSecaoVisivel(proposicao: Proposicao): string | null {
  const { roteiro } = proposicao;
  const secoesAvulsas = roteiro.secoesAvulsas || {};

  const getFirstVisibleFromArray = (secoes?: SecaoRoteiro[]): string | null =>
    secoes?.find(secao => secao.isVisivel)?.uuid || null;

  const getVisibleSection = (secao?: SecaoRoteiro): string | null =>
    secao?.isVisivel ? secao.uuid : null;

  const ordemSecoes: (string | null)[] = [
    getFirstVisibleFromArray(secoesAvulsas.SECOES_ANTES_EMENTA),
    getVisibleSection(roteiro.ementa),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_EMENTA),
    getVisibleSection(roteiro.parecerDoRelator),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_PARECER_DO_RELATOR),
    getVisibleSection(roteiro.discussao),
    getVisibleSection(roteiro.encerramentoDiscussao),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_ENCERRAMENTO_DISCUSSAO),
    getVisibleSection(roteiro.anuncioVotacao),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_ANUNCIO_VOTACAO),
    getVisibleSection(roteiro.encaminhamento),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_ENCAMINHAMENTO),
    getVisibleSection(roteiro.bancada),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_BANCADA),
    getVisibleSection(roteiro.votacao),
    getFirstVisibleFromArray(secoesAvulsas.SECOES_VOTACAO),
    getVisibleSection(roteiro.redacaoFinal),
  ];

  return ordemSecoes.find(uuid => uuid !== null) || null;
}
</script>

<template>
  <div
    class="relative mb-4"
    :class="{'fixed-filter': isFixed}"
  >
    <div class="relative">
      <input
        v-if="roteiro.ordemDia.length > 0"
        id="texto-filtro"
        v-model="filtroTexto"
        type="text"
        autocomplete="off"
        placeholder="Filtrar itens da Pauta"
        class="form-control w-full pl-3 pr-10 py-2 border rounded shadow-sm"
        @keydown.enter="handleEnter"
      >
      <button
        v-if="filtroTexto"
        class="absolute inset-y-0 right-0 flex items-center text-gray-500 hover:text-gray-700"
        @click="clearFiltroTexto"
      >
        <FontAwesomeIcon :icon="faTrash" />
      </button>
    </div>
    <div class="container-list-proposicoes">
      <ul
        v-if="showList && proposicoesFiltradas.length > 0"
        class="absolute bg-white border rounded w-full max-h-52 overflow-auto shadow-md z-10 mt-1"
      >
        <li
          v-for="proposicao in proposicoesFiltradas"
          :key="proposicao.roteiro.uuid"
          class="cursor-pointer px-4 py-2 hover:bg-gray-100"
          :class="{'bg-gray-200': proposicao === selectedProposicao}"
          @click="handleSelect(proposicao)"
        >
          {{ proposicao.tituloFormatado }}
        </li>
      </ul>
    </div>
  </div>

  <ItemMenuNavegacao
    :id="roteiro.abertura.uuid"
    v-model="roteiro.abertura.isVisivel"
    :titulo="roteiro.abertura.titulo"
    :ancora="roteiro.abertura.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.abertura.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () => emit('apresentar-secao', {uuidSecaoRoteiro: roteiro.abertura.uuid})
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_ABERTURA"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => emit('apresentar-secao', {uuidSecaoRoteiro: uuid})
    "
  />

  <div class="item-menu">
    <ItemProcedimentaisNavegacao
      v-if="
        roteiro.ordemTrabalhoVotacaoNominal &&
          roteiro.ordemTrabalhoVotacaoNominal.anuncio
      "
      v-model="roteiro.ordemTrabalhoVotacaoNominal"
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
      :titulo="`Requerimento de VOTAÇÃO NOMINAL ALTERAÇÃO DE ORDEM DOS TRABALHOS`"
      :enable-css="false"
      @apresentar-secao="
        (payload) => emit('apresentar-secao', {uuidSecaoRoteiro: payload.uuid})
      "
    />
  </div>
  <ItemMenuNavegacao
    v-if="roteiro.ordemTrabalho"
    :id="roteiro.ordemTrabalho.uuid"
    v-model="roteiro.ordemTrabalho.isVisivel"
    :titulo="roteiro.ordemTrabalho.titulo"
    :ancora="roteiro.ordemTrabalho.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.ordemTrabalho.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.ordemTrabalho?.uuid,
        })
    "
  />

  <ItemMenuNavegacao
    :id="roteiro.atas.uuid"
    v-model="roteiro.atas.isVisivel"
    :titulo="roteiro.atas.titulo"
    :ancora="roteiro.atas.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.atas.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () => emit('apresentar-secao', {uuidSecaoRoteiro: roteiro.atas.uuid})
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_ATAS"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => emit('apresentar-secao', {uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.expediente"
    :id="roteiro.expediente.uuid"
    v-model="roteiro.expediente.isVisivel"
    :titulo="roteiro.expediente.titulo"
    :ancora="roteiro.expediente.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.expediente.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {uuidSecaoRoteiro: roteiro.expediente?.uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.brevesComunicacoes"
    :id="roteiro.brevesComunicacoes.uuid"
    v-model="roteiro.brevesComunicacoes.isVisivel"
    :titulo="roteiro.brevesComunicacoes.titulo"
    :ancora="roteiro.brevesComunicacoes.uuid"
    :enable-collapse="false"
    :is-apresentando="
      roteiro.brevesComunicacoes.uuid === secaoRoteiroEmApresentacao
    "
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.brevesComunicacoes?.uuid,
        })
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_EXPEDIENTE"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => emit('apresentar-secao', {uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.inversaoPauta"
    :id="roteiro.inversaoPauta.uuid"
    v-model="roteiro.inversaoPauta.isVisivel"
    :titulo="roteiro.inversaoPauta.titulo"
    :ancora="roteiro.inversaoPauta.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.inversaoPauta.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.inversaoPauta?.uuid,
        })
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_INVERSAO_PAUTA"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => emit('apresentar-secao', {uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.introducaoOrdemDia"
    :id="roteiro.introducaoOrdemDia.uuid"
    v-model="roteiro.introducaoOrdemDia.isVisivel"
    :titulo="roteiro.introducaoOrdemDia.titulo"
    :ancora="roteiro.introducaoOrdemDia.uuid"
    :enable-collapse="false"
    :is-apresentando="
      roteiro.introducaoOrdemDia.uuid === secaoRoteiroEmApresentacao
    "
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.introducaoOrdemDia?.uuid,
        })
    "
  />

  <ItemProcedimentaisNavegacao
    v-if="
      roteiro.extraPautaVotacaoNominal &&
      roteiro.extraPautaVotacaoNominal.anuncio
    "
    v-model="roteiro.extraPautaVotacaoNominal"
    :enable-collapse="true"
    :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    :titulo="`Requerimento de VOTAÇÃO NOMINAL EXTRA PAUTA`"
    :enable-css="false"
    @apresentar-secao="
      (payload) => emit('apresentar-secao', {uuidSecaoRoteiro: payload.uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.extraPauta"
    :id="roteiro.extraPauta.uuid"
    v-model="roteiro.extraPauta.isVisivel"
    :titulo="roteiro.extraPauta.titulo"
    :ancora="roteiro.extraPauta.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.extraPauta.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.extraPauta?.uuid,
        })
    "
  />

  <div v-if="roteiro.ordemDia.length > 0">
    <div
      v-for="(sessao, indexSessao) in roteiro.ordemDia"
      :key="indexSessao"
    >
      <div
        v-for="subsessao in sessao.subsessao"
        :key="subsessao.titulo"
      >
        <div
          v-for="proposicao in subsessao.proposicoes"
          :key="proposicao.roteiro.uuid"
        >
          <li class="nav-item sub-title flex-container nav-master">
            <!-- link-group- -->
            <LinkGroup
              :id="`${proposicao.roteiro.uuid}`"
              :enabled-collapse="true"
              :abrir-collapse="
                secaoRoteiroEmApresentacao?.includes(proposicao.roteiro.uuid)
              "
            >
              <template #link-pai>
                <div
                  class="d-flex justify-content-between align-items-center w-100"
                >
                  <div class="mr-auto">
                    <VisibilidadeElemento
                      v-model="proposicao.roteiro.isVisivel"
                      :id-secao-roteiro="proposicao.roteiro.uuid"
                      @ordem-pai="(novoValor) => handleOrdemPai(proposicao.roteiro.uuid, novoValor)"
                    />
                  </div>
                  <div class="mx-auto">
                    <LinkMenuLateral
                      :titulo="`${proposicao.tituloFormatado}`"
                      :ancora="`anchor-${proposicao.roteiro.uuid}`"
                      :disabled="!proposicao.roteiro.isVisivel"
                      :nome-relator="proposicao.nomeRelator"
                    />
                </div>

                <OptionsItemMenu
                  :id="`${proposicao.roteiro.uuid}`"
                  :is-apresentando="verificaSeEstaSendoApresentado(proposicao, secaoRoteiroEmApresentacao)"
                  :is-showing-editing-menu="true"
                  :is-showing-jump-to-slide-icon="false"
                  @apresentar-secao="
                  () => {
                    const uuid = getPrimeiraSecaoVisivel(proposicao);
                          if (uuid) {
                            emit('apresentar-secao', { uuidSecaoRoteiro: uuid });
                          }
                        }"
                />
            </div>
              </template>
              <RoteiroProposicaoNavegacao
                v-model="proposicao.roteiro"
                :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
                :forcar-visibilidade="visibilidadeForcada[proposicao.roteiro.uuid]"
                @apresentar-secao-roteiro="
                  (payload) => emit('apresentar-secao', payload)
                "
              />
            </LinkGroup>
          </li>
        </div>
      </div>
    </div>
  </div>

  <ItemMenuNavegacao
    :id="roteiro.encerramento.uuid"
    v-model="roteiro.encerramento.isVisivel"
    :titulo="roteiro.encerramento.titulo"
    :ancora="roteiro.encerramento.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.encerramento.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.encerramento.uuid,
        })
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_ENCERRAMENTO"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => emit('apresentar-secao', {uuidSecaoRoteiro: uuid})
    "
  />
  <div
    v-if="mostrarBotaoVoltar && secaoRoteiroEmApresentacao"
    class="floating-button-back-to"
    @click="scrollToApresentando(secaoRoteiroEmApresentacao!)"
  >
    <FontAwesomeIcon :icon="['fas', 'fa-location-arrow']" />
    <span class="slide-text">
      Ir para item
      <b>(Apresentando)</b>
    </span>
  </div>
</template>

<style>
.flex-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-item.sub-title.flex-container {
  display: block;
}

.nav-item li {
  padding-left: 2em;
}

@keyframes blink {
  to {
    visibility: hidden;
  }
}

.container-list-proposicoes ul {
  list-style-type: none;
  padding-left: 0;
  margin-left: 0;
  border-bottom: 1px solid #e5e7eb;
}

.container-list-proposicoes li {
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
}

.relative {
  position: sticky;
  top: 0px;
  z-index: 1000;
  background-color: white;
}

.absolute {
  position: absolute;
}

.border {
  border: 1px solid #ccc;
}

.rounded {
  border-radius: 0.375rem;
}

.shadow-sm {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.shadow-md {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.max-h-52 {
  max-height: 13rem;
}

.hover\:bg-gray-100:hover {
  background-color: #f9fafb;
}

.bg-gray-200 {
  background-color: #e5e7eb;
}

.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.inset-y-0 {
  top: 0;
  bottom: 0;
}

.right-0 {
  right: 0;
}

.pl-3 {
  padding-left: 0.75rem;
}

.pr-3 {
  padding-right: 0.75rem;
}

.pr-10 {
  padding-right: 2.5rem;
}

.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.z-10 {
  z-index: 10;
}

.text-gray-500 {
  color: #6b7280;
}

.text-gray-700 {
  color: #374151;
}

.hover\:text-gray-700:hover {
  color: #374151;
}

.right-2 {
  right: 0.5rem;
}

.top-1\/2 {
  top: 50%;
}

.transform {
  transform: translateY(-50%);
}

.-translate-y-1\/2 {
  transform: translateY(-50%);
}

.fixed-filter {
  position: fixed !important;
  top: 80px !important;
  left: 16px !important;
  right: 16px !important;
  z-index: 1000 !important;

  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(6px) !important;
  border-radius: 0.75rem !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
  padding: 1rem !important;
  transition: all 0.3s ease-in-out !important;
}

#texto-filtro {
  width: 100%;
  background-color: rgba(255, 255, 255, 0.9); /* mantém leve opacidade */
  border: 1px solid #d1d5db !important; /* borda cinza clara */
  border-radius: 0.5rem !important;
  padding: 0.5rem 2.5rem 0.5rem 0.75rem !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
  transition: all 0.2s ease-in-out !important;
  backdrop-filter: blur(4px) !important;
}

#texto-filtro {
  outline: none !important;
  /* border-color: #c3afff !important;  roxo leve no foco (ou mude pra outra cor) */
  box-shadow: 0 0 0 2px rgba(225, 223, 231, 0.4) !important;
}

.floating-button {
  position: fixed;
  bottom: 16px;
  right: 16px;
  z-index: 1000;
  background-color: #4f46e5; /* Indigo */
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 9999px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  font-size: 0.875rem;
  transition:
    background-color 0.3s ease,
    transform 0.2s ease;
}

.floating-button:hover {
  background-color: #4338ca;
  transform: scale(1.05);
}

.floating-button-back-to {
  position: fixed;
  bottom: 12vh;
  left: 16px;
  z-index: 1000;
  background-color: #ffe6e6;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 9px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  font-size: 0.875rem;
  transition:
    background-color 0.3s ease,
    transform 0.2s ease;
  color: red !important;
  border: 2px solid #ff4d4d !important;
  display: flex;
  align-items: center;
}

.floating-button-back-to:hover {
  transform: scale(1.05);
}

.floating-button-back-to .slide-text {
  max-width: 0;
  overflow: hidden;
  white-space: nowrap;
  transition: max-width 0.5s ease;
  opacity: 0;
}

.floating-button-back-to:hover .slide-text {
  max-width: 200px;
  opacity: 1;
  margin-left: 8px;
}
</style>
