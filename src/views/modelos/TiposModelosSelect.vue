<script setup lang="ts">
import {onMounted, ref} from 'vue';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import axios, {tratarErroPadrao} from '@/plugins/axios';
import {BFormSelect} from 'bootstrap-vue-next';
import {useCustomToast} from '@/utils/messageToast';

const opcoesTipoModelo = ref<SelectOption[]>([]);
const msg = useCustomToast();

const obterTiposModelo = async (): Promise<void> => {
  try {
    const {data} = await axios.get<SelectOption[]>(
      '/v1/modelo/tipoModelo.select'
    );
    opcoesTipoModelo.value = data;
  } catch (error) {
    msg.showError(tratarErroPadrao(error));
  }
};

onMounted(() => {
  obterTiposModelo();
});

defineExpose({
  obterTiposModelo,
});

const tipoProposicaoSelecionada = defineModel<SelectOption | null>({
  required: true,
});

const emit = defineEmits(['change']);
</script>

<template>
  <BFormSelect
    v-model="tipoProposicaoSelecionada"
    :options="opcoesTipoModelo"
    @change="emit('change')"
  />
</template>

<style scoped></style>
