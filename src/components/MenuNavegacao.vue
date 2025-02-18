<script setup lang="ts">
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {useHandleApresentacao} from '@/composables/useHandleApresentacao';
import {computed, nextTick, onMounted, onUnmounted, watch} from 'vue';
import {useScrollToElement} from '@/composables/useScrollToElement';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import LinkGroup from '@/components/LinkGroup.vue';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import RoteiroPresidente from '@/views/roteiro/domain/roteiro';
import eventBus from "@/utils/eventBus";

export interface MenuNavegacaoProps {
  secaoRoteiroEmApresentacao?: string;
  roteiroPresidente: RoteiroPresidente;
}

const props = defineProps<MenuNavegacaoProps>();

const {scrollToElement} = useScrollToElement();

watch(
  () => props.secaoRoteiroEmApresentacao,
  async (novoValor) => {
    if (novoValor) {
      await nextTick();
      scrollToElement(`item-${novoValor}`, false);
    }
  }
);

/**
 * Function to open the collapse menu.
 * 
 * @param {unknown} id - The identifier of the menu to be opened.
 * @returns {void}
 */
const abrirCollapseDoMenu = (id: unknown): void => {
  const linkGroup = document.querySelector(`[menu-id='${id}']`);
  if (linkGroup) {
    let parentNavItem = linkGroup.closest(".nav-master");
    if (parentNavItem) {
      const toggleButton = parentNavItem.querySelector(".toggle-button");
      if (toggleButton && toggleButton.classList.contains('collapsed')) {
        (toggleButton as HTMLElement).click();
      }
    }
  }
};

const campoEditado = (id: unknown): void => {
  document.querySelectorAll(".pencil-icon").forEach((icon) => icon.classList.add("d-none"));
  document.querySelectorAll(".collapse-header").forEach((header) => header.classList.remove("border-editing"));
  const menuItem = document.querySelector(`[menu-id='${id}']`);
  if (menuItem) {
    menuItem.closest("div")?.querySelector(".pencil-icon")?.classList.remove("d-none");
    const collapseHeader = menuItem.closest(".collapse-header");
    if (collapseHeader) {
      collapseHeader.classList.add("border-editing");
    }
  }
};

onMounted(() => {
  eventBus.on("abrirCollapse", abrirCollapseDoMenu);
  eventBus.on("campoEditado", campoEditado);
});

// Remove o ouvinte ao desmontar o componente (boa prática para evitar vazamento de memória)
onUnmounted(() => {
  eventBus.off("abrirCollapse", abrirCollapseDoMenu);
  eventBus.off("campoEditado", campoEditado);
});

const {enviarMensagemAvancarSlide} = useHandleApresentacao(
  props.roteiroPresidente
);

const roteiro = computed(() => props.roteiroPresidente.roteiro);
</script>

<template>
  <ItemMenuNavegacao
    :id="roteiro.abertura.uuid"
    v-model="roteiro.abertura.isVisivel"
    titulo="Abertura"
    :ancora="roteiro.abertura.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.abertura.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.abertura.uuid})
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_ABERTURA"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => enviarMensagemAvancarSlide({uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    :id="roteiro.atas.uuid"
    v-model="roteiro.atas.isVisivel"
    titulo="Atas"
    :ancora="roteiro.atas.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.atas.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () => enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.atas.uuid})
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_ATAS"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => enviarMensagemAvancarSlide({uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.inversaoPauta"
    :id="roteiro.inversaoPauta.uuid"
    v-model="roteiro.inversaoPauta.isVisivel"
    titulo="Inversão de Pauta"
    :ancora="roteiro.inversaoPauta.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.inversaoPauta.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({
          uuidSecaoRoteiro: roteiro.inversaoPauta.uuid,
        })
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_INVERSAO_PAUTA"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => enviarMensagemAvancarSlide({uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.expediente"
    :id="roteiro.expediente.uuid"
    v-model="roteiro.expediente.isVisivel"
    titulo="Expediente"
    :ancora="roteiro.expediente.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.expediente.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({uuidSecaoRoteiro: roteiro.expediente?.uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.linkExpediente"
    :id="roteiro.linkExpediente.uuid"
    v-model="roteiro.linkExpediente.isVisivel"
    titulo="Link Expediente"
    :ancora="roteiro.linkExpediente.uuid"
    :enable-collapse="false"
    :is-apresentando="
      roteiro.linkExpediente.uuid === secaoRoteiroEmApresentacao
    "
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({
          uuidSecaoRoteiro: roteiro.linkExpediente?.uuid,
        })
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_EXPEDIENTE"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => enviarMensagemAvancarSlide({uuidSecaoRoteiro: uuid})
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.brevesComunicacoes"
    :id="roteiro.brevesComunicacoes.uuid"
    v-model="roteiro.brevesComunicacoes.isVisivel"
    titulo="Breves Comunicações"
    :ancora="roteiro.brevesComunicacoes.uuid"
    :enable-collapse="false"
    :is-apresentando="
      roteiro.brevesComunicacoes.uuid === secaoRoteiroEmApresentacao
    "
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({
          uuidSecaoRoteiro: roteiro.brevesComunicacoes?.uuid,
        })
    "
  />

  <ItemMenuNavegacao
    v-if="roteiro.introducaoOrdemDia"
    :id="roteiro.introducaoOrdemDia.uuid"
    v-model="roteiro.introducaoOrdemDia.isVisivel"
    titulo="Introdução à Ordem do Dia"
    :ancora="roteiro.introducaoOrdemDia.uuid"
    :enable-collapse="false"
    :is-apresentando="
      roteiro.introducaoOrdemDia.uuid === secaoRoteiroEmApresentacao
    "
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({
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
            <LinkGroup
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
                  (payload) => enviarMensagemAvancarSlide(payload)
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
    titulo="Tipo de Finalização"
    :ancora="roteiro.encerramento.uuid"
    :enable-collapse="false"
    :is-apresentando="roteiro.encerramento.uuid === secaoRoteiroEmApresentacao"
    @apresentar-secao="
      () =>
        enviarMensagemAvancarSlide({
          uuidSecaoRoteiro: roteiro.encerramento.uuid,
        })
    "
  />

  <ItemSecaoAvulsaNavegacao
    :secoes-avulsas="roteiro.secoesAvulsas.SECOES_ENCERRAMENTO"
    :cod-secao-em-apresentacao="secaoRoteiroEmApresentacao"
    @apresentar-secao="
      (uuid) => enviarMensagemAvancarSlide({uuidSecaoRoteiro: uuid})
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

/* Blinking effect */
@keyframes blink {
  to {
    visibility: hidden;
  }
}

.pencil-icon {
  margin-left: auto;
  color: #d3d3d3;
}

.collapse-header.border-editing {
  border: 1px solid #86b7fe; /* Ajustar a borda do menu para azul quando em edição */
}
</style>
