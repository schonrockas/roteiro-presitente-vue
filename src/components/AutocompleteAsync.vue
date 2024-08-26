<script setup lang="ts">
import {ref, watch, defineModel} from "vue";
import axios from "@/plugins/axios";

export interface AutocompleteProps {
    id: string,
    apiUrl: string,
    placeholder?: string,
    multiple?: boolean,
    closeOnSelect?: boolean,
    disabled?: boolean,
    manterPesquisa?: boolean,
    limit?: number,
    label?: string
}

export type SelectOption = {
  value: string
  text: string
};

const props = withDefaults(defineProps<AutocompleteProps>(),
    {placeholder: "Comece a digitar para ver as opções",
      multiple: false,
      closeOnSelect: false,
      disabled: false,
      manterPesquisa: false,
      limit: 300}
);

const value = defineModel({required: true});
const options = ref([]);
const isLoading = ref(false);
let timer : ReturnType<typeof setTimeout> = null;
const emit = defineEmits(['selecionado']);

const obterOpcoes = (query, id) => {
  if (query == null || query.length == 0) return;

  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  timer = setTimeout(() => {
    isLoading.value = true;
    axios.get<SelectOption[]>(`${props.apiUrl}?query=${query}`)
        .then(({data}) => {
          options.value = data;
        })
        .finally(() => isLoading.value = false)
  }, 400);
};

watch(value, (newValue) => {
  if(newValue === null) options.value = [];
});


</script>

<template>
  <div>
    <label v-if="label" :for="id">{{label}}
      <slot name="labelExtra"></slot>
    </label>
    <Multiselect
        :id="id"
        v-model="value"
        :searchable="true"
        :options="options"
        :placeholder="props.placeholder"
        :internal-search="false"
        :close-on-select="!multiple || closeOnSelect"
        :clear-on-select="true"
        :multiple="multiple"
        :hide-selected="!multiple"
        :preserve-search="manterPesquisa"
        :options-limit="limit"
        :show-no-results="true"
        @search-change="obterOpcoes"
        selectLabel="Aperte [Enter] para selecionar"
        deselectLabel="Aperte [Enter] para remover"
        label="text"
        track-by="value"
        :disabled="disabled"
        :loading="isLoading"
        @select="emit('selecionado')"
    >
      <template #noResult>
        <span>Nenhum resultado encontrado</span>
      </template>

      <template #noOptions>
        <span>Comece a digitar para ver as opções</span>
      </template>

    </Multiselect>
  </div>
</template>

<style scoped>
</style>