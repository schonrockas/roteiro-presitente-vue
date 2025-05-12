<script setup lang="ts">
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {computed, ref} from 'vue';
import LinkGroup from '@/components/LinkGroup.vue';
import ItemMenuNavegacao from '@/components/ItemMenuNavegacao.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import OptionsItemMenu from './OptionsItemMenu.vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { useVisibilidade } from '@/composables/useVisibilidadeWs';

export interface ItemProcedimentaisNavegacaoProps {
  uuidSecaoEmApresentacao?: string;
  enableCollapse: boolean;
  enableCss?: boolean;
  titulo: string;
}

const props = withDefaults(defineProps<ItemProcedimentaisNavegacaoProps>(), {
  enableCss: true,
  uuidSecaoEmApresentacao: '',
});

export interface ProcedimentalNavegacaoEmits {
  (event: 'apresentarSecao', payload: {uuid: string}): void;
  (event: 'acordarPai'): void;
  (event: 'ordemPai', novoValor: boolean): void;
}
const emit = defineEmits<ProcedimentalNavegacaoEmits>();

const isApresentandoProcedimental = computed(() => {
  return (
    props.uuidSecaoEmApresentacao?.includes(roteiroProcedimental.value.uuid) ||
    false
  );
});

const roteiroProcedimental = defineModel<RoteiroProcedimental>({
  required: true,
});

const linkRef = ref<HTMLElement | null>(null);

const handleItemClick = (): void => {
  linkRef.value?.click();
};

const {roteiroEmEdicao} = useRoteiroStore();

const {enviarMensagemVisibilidade} = useVisibilidade(roteiroEmEdicao);

const updateVisibility = (obj: RoteiroProcedimental, novoValor: boolean): void => {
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

function handleAcordarPai(): void {
  updateVisibility(roteiroProcedimental.value, true);
  roteiroProcedimental.value.isVisivel = true;
  emit('acordarPai');
}

function handleOrdemPai(novoValor: boolean): void {
  roteiroProcedimental.value.isVisivel = novoValor;
  roteiroProcedimental.value.anuncio.isVisivel = novoValor;
  roteiroProcedimental.value.encaminhamento.isVisivel = novoValor;
  roteiroProcedimental.value.orientacaoBancada.isVisivel = novoValor;
  roteiroProcedimental.value.votacao.isVisivel = novoValor;
  emit('ordemPai', novoValor);
}
</script>

<template>
  <div v-if="roteiroProcedimental">
    <div
      :id="`item-${roteiroProcedimental.uuid}`"
      :class="
        props.enableCss
          ? 'nav-item sub-title flex-container item-procedimental'
          : ''
      "
    >
      <LinkGroup
        :id="`${roteiroProcedimental.uuid}`"
        :enabled-collapse="enableCollapse"
        :abrir-collapse="isApresentandoProcedimental"
      >
        <template #link-pai>
          <div
            class="d-flex justify-content-between align-items-center w-100"
            @click="handleItemClick"
          >
            <div class="mr-auto">
              <VisibilidadeElemento
                v-model="roteiroProcedimental.isVisivel"
                :id-secao-roteiro="roteiroProcedimental.uuid"
                @acordar-pai="handleAcordarPai"
                @ordem-pai="handleOrdemPai"
              />
            </div>
            <div class="mx-auto">
              <LinkMenuLateral
                ref="linkRef"
                :titulo="titulo"
                :ancora="`anchor-${roteiroProcedimental.uuid}`"
                :disabled="!roteiroProcedimental.isVisivel"
              />
            </div>

            <OptionsItemMenu
              :id="roteiroProcedimental.uuid"
              :is-apresentando="isApresentandoProcedimental"
              :is-showing-editing-menu="true"
              :is-showing-jump-to-slide-icon="true"
              @apresentar-secao="
                emit('apresentarSecao', {
                  uuid: roteiroProcedimental.anuncio.uuid,
                })
              "
            />
          </div>
        </template>
        <div style="padding-left: 20px">
          <ItemMenuNavegacao
            :id="roteiroProcedimental.anuncio.uuid"
            v-model="roteiroProcedimental.anuncio.isVisivel"
            :is-apresentando="
              uuidSecaoEmApresentacao === roteiroProcedimental.anuncio.uuid
            "
            :enable-collapse="false"
            titulo="Anúncio"
            :ancora="roteiroProcedimental.anuncio.uuid"
            @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiroProcedimental.anuncio.uuid,
                })
            "
            @acordar-pai="handleAcordarPai"
          />

          <ItemMenuNavegacao
            :id="roteiroProcedimental.encaminhamento.uuid"
            v-model="roteiroProcedimental.encaminhamento.isVisivel"
            :is-apresentando="
              uuidSecaoEmApresentacao ===
                roteiroProcedimental.encaminhamento.uuid
            "
            :enable-collapse="false"
            titulo="Encaminhamento"
            :ancora="roteiroProcedimental.encaminhamento.uuid"
            @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiroProcedimental.encaminhamento.uuid,
                })
            "
            @acordar-pai="handleAcordarPai"
          />

          <ItemMenuNavegacao
            :id="roteiroProcedimental.orientacaoBancada.uuid"
            v-model="roteiroProcedimental.orientacaoBancada.isVisivel"
            :is-apresentando="
              uuidSecaoEmApresentacao ===
                roteiroProcedimental.orientacaoBancada.uuid
            "
            :enable-collapse="false"
            titulo="Orientação de Bancada"
            :ancora="roteiroProcedimental.orientacaoBancada.uuid"
            @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiroProcedimental.orientacaoBancada.uuid,
                })
            "
            @acordar-pai="handleAcordarPai"
          />

          <ItemMenuNavegacao
            :id="roteiroProcedimental.votacao.uuid"
            v-model="roteiroProcedimental.votacao.isVisivel"
            :is-apresentando="
              uuidSecaoEmApresentacao === roteiroProcedimental.votacao.uuid
            "
            :enable-collapse="false"
            titulo="Votação"
            :ancora="roteiroProcedimental.votacao.uuid"
            @apresentar-secao="
              () =>
                emit('apresentarSecao', {
                  uuid: roteiroProcedimental.votacao.uuid,
                })
            "
            @acordar-pai="handleAcordarPai"
          />
        </div>
      </LinkGroup>
    </div>
  </div>
</template>

<style scoped>
.secao-avulsa-label {
  font-size: 0.675rem;
  color: #6c757d;
  margin-left: 10px;
}

.secao-avulsa-container:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

.secao-avulsa-container {
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-procedimental {
  margin-left: 2em;
}
</style>
