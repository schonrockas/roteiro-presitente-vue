<script setup lang="ts">
import LinkGroup from '@/components/LinkGroup.vue';
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import VisibilidadeElementoWrapper from '@/components/VisibilidadeElementoWrapper.vue';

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

</script>

<template>
  <li class="nav-item sub-title flex-container">
    <LinkGroup :enabledCollapse="enableCollapse" :is-apresentando="isApresentando">
      <slot name="link-pai" v-if="enableCollapse"></slot>
      <slot v-if="!enableCollapse"></slot>
      <VisibilidadeElementoWrapper :id="id"
                                   :titulo="titulo" />
      <LinkMenuLateral :id="`botao-link-${id}`" :titulo="titulo"
                       :ancora="ancora" :is-apresentando="isApresentando"/>
    </LinkGroup>
  </li>
</template>

<style scoped>

</style>