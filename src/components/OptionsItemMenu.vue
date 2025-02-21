<script setup lang="ts">
import JumpToSlideIcon from './JumpToSlideIcon.vue';
import PencilView from './PencilView.vue';

defineProps<{
  isApresentando: boolean;
  isShowingEditingMenu: boolean;
  isShowingJumpToSlideIcon: boolean;
  id: string;
}>();

const emit = defineEmits(['apresentarSecao']);
</script>

<template>
  <div
    class="icon-container icon-container-options"
  >
    <PencilView
      :id="id"
      :enabled="true"
    />
    
    <JumpToSlideIcon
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
