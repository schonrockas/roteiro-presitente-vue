<script setup lang="ts">
import {ref} from 'vue';
import {Placeholder} from '../domain/ProposicaoPlaceholders';
import CopyIcon from 'vue-material-design-icons/ContentCopy.vue';
import {BTable, BTooltip} from 'bootstrap-vue-next';

export interface PlaceholderProps {
  placeholder: Placeholder[];
}

const props = defineProps<PlaceholderProps>();

const copiado = ref<string | null>(null);

const emit = defineEmits(['error']);

const copiarTexto = (texto: string): void => {
  navigator.clipboard
    .writeText(texto)
    .then(() => {
      copiado.value = texto;
      setTimeout(() => {
        copiado.value = null;
      }, 3000);
    })
    .catch(() => {
      emit('error', 'Erro ao copiar texto.');
    });
};
</script>

<template>
  <BTable
    striped
    :items="props.placeholder"
    :fields="[
      {key: 'placeholder', label: 'Placeholder'},
      {key: 'description', label: 'Descrição'},
    ]"
  >
    <template #cell(placeholder)="data">
      <div class="tooltip-wrapper">
        <BTooltip
          :target="'tooltip-icon-' + data.index"
          placement="top"
          custom-class="custom-tooltip"
        >
          <div class="tooltip-content">
            <span
              v-for="(line, index) in data.item.examples.split('\n')"
              :key="index"
            >
              {{ line }}
              <br />
            </span>
          </div>
        </BTooltip>
        <div class="placeholder-container">
          <div class="tooltip-icon-container">
            <button
              class="copy-button"
              @click="copiarTexto(data.value)"
            >
              <CopyIcon :size="20" />
            </button>
            <span class="placeholder-text">{{ data.value }}</span>
          </div>
          <font-awesome-icon
            :id="'tooltip-icon-' + data.index"
            :icon="['fas', 'circle-question']"
            class="tooltip-icon"
          />
        </div>
        <small
          v-if="copiado === data.value"
          class="text-success mt-1"
        >
          Copiado para a área de transferência!
        </small>
      </div>
    </template>
  </BTable>
</template>

<style lang="css" scoped>
.menu-items {
  margin-left: 5px;
  padding-bottom: 100px;
}
.tooltip-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start; /* Alinha à esquerda */
  position: relative;
}

.placeholder-container {
  display: flex;
  align-items: center;
  justify-content: space-between; /* Distribui o espaço entre os elementos */
  width: 100%; /* Garante que o container ocupe toda a largura disponível */
}

.tooltip-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  position: relative;
}

.tooltip-icon-container {
  display: flex;
  align-items: center;
  gap: 5px;
}

.tooltip-icon {
  font-size: 14px;
  cursor: pointer;
}

.custom-tooltip {
  position: absolute;
  bottom: 100%;
  left: 0;
  transform: translateY(-4px);
  white-space: pre-line;
  background: #fff;
  color: #333;
  padding: 6px 10px;
  border-radius: 5px;
  box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.2);
  max-width: 250px;
  text-align: left;
}

.tooltip-content {
  display: block;
}
.copy-button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 16px;
  color: #007bff;
  padding: 0;
  margin-left: auto;
}

.copy-button:hover {
  color: #0056b3;
}

small.text-success {
  display: block;
  font-size: 12px;
  text-align: right;
}
</style>
