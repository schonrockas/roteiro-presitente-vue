<script setup lang="ts">
import {RoteiroDestaques} from '@/views/ordemDia/types/Procedimental';
import {useVisibilidade} from '@/composables/useVisibilidadeWs';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import LinkGroup from '@/components/LinkGroup.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import OptionsItemMenu from '@/components/OptionsItemMenu.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import {ref} from 'vue';

export interface ItemProcedimentaisNavegacaoDestaqueProps {
  uuidSecaoRoteiroEmApresentacao?: string;
}

const props = defineProps<ItemProcedimentaisNavegacaoDestaqueProps>();

export interface DestaqueNavegacaoEmits {
  (event: 'apresentarSecao', payload: {uuid: string}): void;
}

const emit = defineEmits<DestaqueNavegacaoEmits>();

const roteiros = defineModel<RoteiroDestaques[]>({
  required: true,
});

function handleOrdemPai(novoValor: boolean, roteiro: RoteiroDestaques): void {
  roteiro.isVisivel = novoValor;
  roteiro.conteudo.isVisivel = novoValor;
  roteiro.votacao.isVisivel = novoValor;
}
const linkRef = ref<HTMLElement | null>(null);

const handleItemClick = (): void => {
  linkRef.value?.click();
};

function handleAcordarPai(roteiro : RoteiroDestaques): void {
  updateVisibility(roteiro, true);
  roteiro.isVisivel = true;
}

const {roteiroEmEdicao} = useRoteiroStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

const updateVisibility = (obj: RoteiroDestaques, novoValor: boolean): void => {
  if (obj) {
    obj.isVisivel = novoValor;
    if(roteiroEmEdicao.codRoteiroPresidente){
      enviarMensagemVisibilidade(
        obj.uuid,
        novoValor
      );
    }
  }
};

</script>

<template>
  <div
    v-for="(roteiro, indexRoteiro) in roteiros"
    :key="indexRoteiro"
  >
    <div v-if="roteiro">
      <div
        :id="`item-${roteiro.uuid}`"
        :class="
          'nav-item sub-title flex-container item-procedimental'
      "
      >
        <LinkGroup
          :id="`${roteiro.uuid}`"
          :enabled-collapse="true"
          :abrir-collapse="props.uuidSecaoRoteiroEmApresentacao?.includes(roteiro.uuid) || false"
        >
          <template #link-pai>
            <div
              class="d-flex justify-content-between align-items-center w-100"
              @click="handleItemClick"
            >
              <div class="mr-auto">
                <VisibilidadeElemento
                  v-model="roteiro.isVisivel"
                  :id-secao-roteiro="roteiro.uuid"
                  @acordar-pai="handleAcordarPai(roteiro)"
                  @ordem-pai="(visibilidade) => handleOrdemPai(visibilidade, roteiro)"
                />
              </div>
              <div class="mx-auto">
                <LinkMenuLateral
                  ref="linkRef"
                  :titulo="roteiro.titulo"
                  :ancora="`anchor-${roteiro.uuid}`"
                  :disabled="!roteiro.isVisivel"
                />
              </div>

              <OptionsItemMenu
                :id="roteiro.uuid"
                :is-apresentando="props.uuidSecaoRoteiroEmApresentacao?.includes(roteiro.uuid) || false"
                :is-showing-editing-menu="true"
                :is-showing-jump-to-slide-icon="true"
                @apresentar-secao="
                emit('apresentarSecao', {
                  uuid: roteiro.conteudo.uuid,
                })
              "
              />
            </div>
          </template>
          <div style="padding-left: 20px">
            <ItemMenuNavegacao
              :id="roteiro.votacaoNominal.uuid"
              v-model="roteiro.votacaoNominal.isVisivel"
              :is-apresentando="
              roteiro === roteiro.votacaoNominal.uuid
            "
              :enable-collapse="false"
              :titulo="roteiro.votacaoNominal.titulo"
              :ancora="roteiro.votacaoNominal.uuid"
              @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiro.votacaoNominal.uuid,
                })
            "
              @acordar-pai="handleAcordarPai"
            />

            <ItemMenuNavegacao
              :id="roteiro.conteudo.uuid"
              v-model="roteiro.conteudo.isVisivel"
              :is-apresentando="
              uuidSecaoRoteiroEmApresentacao ===
                roteiro.conteudo.uuid
            "
              :enable-collapse="false"
              :titulo="roteiro.conteudo.titulo"
              :ancora="roteiro.conteudo.uuid"
              @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiro.conteudo.uuid,
                })
            "
              @acordar-pai="handleAcordarPai"
            />


            <ItemMenuNavegacao
              :id="roteiro.votacao.uuid"
              v-model="roteiro.votacao.isVisivel"
              :is-apresentando="
              uuidSecaoRoteiroEmApresentacao === roteiro.votacao.uuid
            "
              :enable-collapse="false"
              titulo="Votação"
              :ancora="roteiro.votacao.uuid"
              @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiro.votacao.uuid,
                })
            "
              @acordar-pai="handleAcordarPai"
            />
          </div>
        </LinkGroup>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
