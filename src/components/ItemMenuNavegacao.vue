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

const emit = defineEmits(['apresentarSecao']);


</script>

<template>
  <li class="nav-item sub-title flex-container" :id="`item-${id}`">
    <LinkGroup :enabledCollapse="enableCollapse" :is-apresentando="isApresentando">
      <VisibilidadeElementoWrapper :id="id"
                                   :titulo="titulo" />
      <LinkMenuLateral :id="`botao-link-${id}`" :titulo="titulo"
                       :ancora="ancora" :is-apresentando="isApresentando"/>
      <font-awesome-icon class="jum-to-slide-icon"
                         :icon="['fa', 'circle-play']"
                         :class="[isApresentando ? 'apresentando' : '']"
                         @click="emit('apresentarSecao')" />
    </LinkGroup>
  </li>
</template>

<style scoped>



</style>