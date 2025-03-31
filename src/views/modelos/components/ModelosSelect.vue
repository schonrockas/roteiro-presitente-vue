<script setup lang="ts">
import {BFormGroup, BFormSelect} from 'bootstrap-vue-next';
import {SelectOption} from '@/components/AutocompleteAsync.vue';
import {TipoModeloType} from '../Modelos.vue';

export interface ModeloSelectProps {
  label: string;
  options: SelectOption[];
  id?: string;
}

withDefaults(defineProps<ModeloSelectProps>(), {
  id: 'modelo-select',
});

const modelValue = defineModel<number | SelectOption | TipoModeloType | null>({
  required: true,
});

const emit = defineEmits(['change']);

const handleChange = (
  value: number | SelectOption | TipoModeloType | null
): void => {
  emit('change', value);
};
</script>

<template>
  <BFormGroup
    :id="`${id}-group`"
    :label="label"
    label-class="fw-bold"
  >
    <BFormSelect
      :id="id"
      v-model="modelValue"
      :options="options"
      class="modelo-select"
      @change="handleChange"
    />
  </BFormGroup>
</template>

<style scoped>
.modelo-select {
  height: 46px;
  font-size: 1rem;
  min-width: 100%;
  border-radius: 4px;
}
</style>
