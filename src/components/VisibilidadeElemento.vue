<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoteiroStore } from '@/stores/useRoteiroStore';

const store = useRoteiroStore();

const alternarVisibilidade = (item: string) => {
  store.alternarVisibilidade(item);
};

export interface VisibilidadeElementoProps {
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
  <font-awesome-icon @click="alternarVisibilidade(props.id)"
    :icon="['fa', store.roteiroEmEdicao.visibilidadeComponentes.get(props.id) ? 'eye' : 'eye-slash']"
    alt="Abrir roteiro" title="Visível" class="icon-eye" />
</template>

<style scoped>
</style>