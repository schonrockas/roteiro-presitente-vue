<script setup lang="ts">
import LinkGroup from '@/components/LinkGroup.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import OptionsItemMenu from '@/components/OptionsItemMenu.vue';
import { ref } from 'vue';

export interface ItemMenuNavegacaoProps {
  id: string;
  titulo: string;
  ancora: string;
  enableCollapse: boolean;
  isApresentando?: boolean;
}

withDefaults(defineProps<ItemMenuNavegacaoProps>(), {
  isApresentando: false,
});

const emit = defineEmits(['apresentarSecao', 'acordarPai']);

const isVisivel = defineModel<boolean>({required: true});

const linkRef = ref<HTMLElement | null>(null);

const handleItemClick = () : void => {
  linkRef.value?.click();
};

</script>

<template>
  <li
    :id="`item-${id}`"
    class="nav-item sub-title flex-container mouse-pointer"
    @click="handleItemClick"
  >
    <!-- link-group- -->
    <LinkGroup
      :id="`${id}`"
      :enabled-collapse="enableCollapse"
      :is-apresentando="isApresentando"
      :abrir-collapse="isVisivel"
    >
      <VisibilidadeElemento
        v-model="isVisivel"
        :id-secao-roteiro="id"
        @acordar-pai="(novoValor: boolean) => emit('acordarPai', novoValor)"
      />
      <LinkMenuLateral
        ref="linkRef"
        :titulo="titulo"
        :ancora="ancora"
        :disabled="!isVisivel"
        :is-apresentando="isApresentando"
      />
      <template #toggle-button>
        <OptionsItemMenu
          :id="id"
          :is-apresentando="isApresentando"
          :is-showing-editing-menu="true"
          :is-showing-jump-to-slide-icon="true"
          @apresentar-secao="() => emit('apresentarSecao')"
        />
      </template>
    </LinkGroup>
  </li>
</template>

<style scoped>
nav-item {
  margin-top: 3px;
}

.collapse-header {
  padding-left: 2em;
}

.icon-container {
  display: flex;
  align-items: center;
  margin-left: auto; /* Alinha os ícones à direita */
}
</style>
