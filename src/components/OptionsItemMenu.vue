<script setup lang="ts">
import JumpToSlideIcon from './JumpToSlideIcon.vue';
import PencilView from './PencilView.vue';

defineProps<{
  isApresentando: boolean;
  isShowingEditingMenu: boolean;
  isShowingJumpToSlideIcon: boolean;
}>();

const emit = defineEmits(['apresentarSecao']);
</script>

<template>
  <div
    class="icon-container icon-container-options"
  >
    <PencilView
      v-show="isShowingEditingMenu"
      @apresentar-secao="() => emit('apresentarSecao')"
    />
    
    <JumpToSlideIcon
      v-show="isShowingJumpToSlideIcon"
      :is-apresentando="isApresentando"
      @apresentar-secao="() => emit('apresentarSecao')"
    />
  </div>
</template>

<style scoped>
.icon-container {
  display: flex;
  align-items: center;
}
</style>
