<script setup lang="ts">
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import LinkGroup from '@/components/LinkGroup.vue';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import {Roteiro} from '@/views/roteiro/domain/roteiro';
import { Proposicao } from '@/views/ordemDia/types/Proposicao';
import { nextTick, ref, watch, computed, onMounted } from 'vue';
import { useScrollToElement } from '@/composables/useScrollToElement';

export interface MenuNavegacaoProps {
  secaoRoteiroEmApresentacao?: string;
}

const props = defineProps<MenuNavegacaoProps>();
const roteiro = defineModel<Roteiro>({ required: true });

const emit = defineEmits<{
  (
    event: 'apresentar-secao',
    payload: { uuidSecaoRoteiro: string | undefined }
  ): void;
}>();

const { scrollToElement } = useScrollToElement();
const filtroTexto = ref('');
const selectedProposicao = ref<Proposicao | null>(null);

const proposicoesFiltradas = computed(() => {
  const texto = filtroTexto.value.toLowerCase();
  if (!texto) return [];
  return roteiro.value.ordemDia.flatMap(sessao =>
    sessao.subsessao.flatMap(subsessao =>
      subsessao.proposicoes.filter(proposicao =>
        proposicao.tituloFormatado.toLowerCase().includes(texto)
      )
    )
  );
});

/**
 * Handles the selection of a given proposition.
 * 
 * @param {Proposicao} proposicao - The proposition to be handled upon selection.
 * @returns {Promise<void>} A promise that resolves when the selection handling is complete.
 */
async function handleSelect(proposicao: Proposicao): Promise<void> {
  filtroTexto.value = proposicao.tituloFormatado;
  selectedProposicao.value = proposicao;
  await nextTick();
  console.log(proposicao.roteiro.uuid);
  scrollToElement(`item-${proposicao.roteiro.uuid}`, false);
  filtroTexto.value = '';
}

/**
 * Clears the text filter.
 *
 * @returns {void}
 */
function clearFiltroTexto() : void {
  filtroTexto.value = '';
  selectedProposicao.value = null;
}

watch(
  () => props.secaoRoteiroEmApresentacao,
  async novoValor => {
    if (novoValor) {
      await nextTick();
      scrollToElement(`item-${novoValor}`, false);
    }
  }
);


onMounted(() => {
  // alert(roteiro.value.inversaoPauta.uuid);
});

</script>

<template>
  <div class="relative mb-4">
    <div class="flex items-center">
      <input
        type="text"
        v-model="filtroTexto"
        placeholder="Filtrar itens de menu"
        class="form-control flex-grow"
      />
      <button
        v-if="filtroTexto"
        @click="clearFiltroTexto"
        class="ml-2 text-gray-500 hover:text-gray-700"
      >
        &#x2715;
      </button>
    </div>

    <div
      v-if="proposicoesFiltradas.length"
      class="absolute bg-white border rounded w-full max-h-48 overflow-auto shadow-md z-10"
    >
      <div
        v-for="proposicao in proposicoesFiltradas"
        :key="proposicao.roteiro.uuid"
        class="cursor-pointer p-2 hover:bg-gray-100 border-b"
        :class="{ 'bg-gray-200': proposicao === selectedProposicao }"
        @click="handleSelect(proposicao)"
      >
        {{ proposicao.tituloFormatado }}
      </div>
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

  <ItemMenuNavegacao
    v-if="roteiro.ordemTrabalho && roteiro.ordemTrabalho.valor"
    :id="roteiro.ordemTrabalho.uuid"
    v-model="roteiro.ordemTrabalho.isVisivel"
    :titulo="roteiro.ordemTrabalho.titulo"
    :ancora="roteiro.ordemTrabalho.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.ordemTrabalho.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.ordemTrabalho.uuid,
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
          uuidSecaoRoteiro: roteiro.inversaoPauta.uuid,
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
    v-if="roteiro.linkExpediente"
    :id="roteiro.linkExpediente.uuid"
    v-model="roteiro.linkExpediente.isVisivel"
    :titulo="roteiro.linkExpediente.titulo"
    :ancora="roteiro.linkExpediente.uuid"
    :enable-collapse="false"
    :is-apresentando="
      roteiro.linkExpediente.uuid === secaoRoteiroEmApresentacao
    "
    @apresentar-secao="
      () =>
        emit('apresentar-secao', {
          uuidSecaoRoteiro: roteiro.linkExpediente?.uuid,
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
                <VisibilidadeElemento
                  v-model="proposicao.roteiro.isVisivel"
                  :id-secao-roteiro="proposicao.roteiro.uuid"
                />

                <LinkMenuLateral
                  :titulo="`${proposicao.tituloFormatado}`"
                  :ancora="`anchor-${proposicao.roteiro.uuid}`"
                />
              </template>

              <RoteiroProposicaoNavegacao
                v-model="proposicao.roteiro"
                :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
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

.relative {
  position: relative;
}

.absolute {
  position: absolute;
  top: 100%;
  left: 0;
}

.border-b {
  border-bottom: 1px solid #e5e7eb;
}

.bg-gray-200 {
  background-color: #e5e7eb;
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
</style>
