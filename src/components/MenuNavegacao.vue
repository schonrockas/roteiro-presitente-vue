<script setup lang="ts">
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import ItemSecaoAvulsaNavegacao from '@/components/ItemSecaoAvulsaNavegacao.vue';
import {nextTick, onMounted, watch} from 'vue';
import {useScrollToElement} from '@/composables/useScrollToElement';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import LinkGroup from '@/components/LinkGroup.vue';
import RoteiroProposicaoNavegacao from '@/components/RoteiroProposicaoNavegacao.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import {Roteiro} from '@/views/roteiro/domain/roteiro';
import ItemProcedimentaisNavegacao from './ItemProcedimentaisNavegacao.vue';

export interface MenuNavegacaoProps {
  secaoRoteiroEmApresentacao?: string;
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

const roteiro = defineModel<Roteiro>({required: true});

const emit = defineEmits<{
  (
    event: 'apresentar-secao',
    payload: {uuidSecaoRoteiro: string | undefined}
  ): void;
}>();

onMounted(() => {
  // alert(roteiro.value.inversaoPauta.uuid);
});

</script>

<template>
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
      
      v-if="roteiro.ordemTrabalhoVotacaoNominal && roteiro.ordemTrabalhoVotacaoNominal.anuncio"
      v-model=" roteiro.ordemTrabalhoVotacaoNominal"
      :enable-collapse="true"
      :uuid-secao-em-apresentacao="secaoRoteiroEmApresentacao"
      :titulo="`Requerimento de VOTAÇÃO NOMINAL ALTERAÇÃO DE ORDEM DOS TRABALHOS`"
      :enableCss="false"
      @apresentar-secao="(payload) => emit('apresentar-secao', {uuidSecaoRoteiro: payload.uuid})"

    />
</div>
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


</style>
