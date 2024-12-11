<script setup lang="ts">
import LinkGroup from '@/components/LinkGroup.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import JumpToSlideIcon from '@/components/JumpToSlideIcon.vue';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';

export interface ItemMenuNavegacaoProps {
  id:string;
  titulo: string;
  ancora: string;
  enableCollapse: boolean;
  isApresentando?: boolean;
}

const props = withDefaults(defineProps<ItemMenuNavegacaoProps>(), {
  isApresentando: false
});

const emit = defineEmits(['apresentarSecao']);

const isVisivel = defineModel<boolean>({required: true});

</script>

<template>
  <li class="nav-item sub-title flex-container" :id="`item-${id}`">
    <LinkGroup :enabledCollapse="enableCollapse" :is-apresentando="isApresentando">
      <VisibilidadeElemento :id-secao-roteiro="id" v-model="isVisivel"/>
      <LinkMenuLateral :titulo="titulo" :ancora="ancora" :is-apresentando="isApresentando"/>
      <template #toggle-button>
        <JumpToSlideIcon :isApresentando="isApresentando" @apresentarSecao="() => emit('apresentarSecao')" />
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