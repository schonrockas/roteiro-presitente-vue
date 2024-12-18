<script setup lang="ts">
import LinkGroup from '@/components/LinkGroup.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';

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

const emit = defineEmits(['apresentarSecao']);

const isVisivel = defineModel<boolean>({required: true});
</script>

<template>
  <li
    :id="`item-${id}`"
    class="nav-item sub-title flex-container"
  >
    <LinkGroup
      :enabled-collapse="enableCollapse"
      :is-apresentando="isApresentando"
    >
      <VisibilidadeElemento
        v-model="isVisivel"
        :id-secao-roteiro="id"
      />
      <LinkMenuLateral
        :titulo="titulo"
        :ancora="ancora"
        :is-apresentando="isApresentando"
      />
      <template #toggle-button>
        <JumpToSlideIcon
          :is-apresentando="isApresentando"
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

</style>
