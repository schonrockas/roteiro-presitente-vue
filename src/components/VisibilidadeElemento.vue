<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';

const roteiroStore = useRoteiroStore();

const alternarVisibilidade = (item: string) => {
  roteiroStore.alternarVisibilidade(item);
};

export interface VisibilidadeElementoProps{
  id: string,
  titulo?: string,
  placeholder?: string,
  ancora?: string,
}

const props = withDefaults(defineProps<VisibilidadeElementoProps>(),
    {
        placeholder: `Edição da seção do documento`,
    }
);

const emit = defineEmits(['keyup', 'blur']);

</script>

<template>
      <a :href="`#${props.ancora}`" class="btn btn-link" :id="`${props.ancora}`"> :{{props.titulo}} </a>
      <font-awesome-icon 
      @click="alternarVisibilidade(props.id)"
      :icon="['fa', roteiroStore.exibicoes.abertura ? 'eye' : 'eye-slash']" 
      alt="Abrir roteiro" 
      title="Visível"
      class="icon-eye" />
</template>

<style scoped>

</style>