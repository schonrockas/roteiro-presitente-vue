<script setup lang="ts">
import {ref} from 'vue';
import CopyIcon from 'vue-material-design-icons/ContentCopy.vue';
import {BTooltip} from 'bootstrap-vue-next';
import {Placeholder} from '../types';

export interface PlaceholderProps {
  placeholder: Placeholder[];
}

const props = defineProps<PlaceholderProps>();

const copiado = ref<string | null>(null);
const tooltipVisible = ref<number | null>(null);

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

const showTooltip = (index: number): void => {
  tooltipVisible.value = index;
};

const hideTooltip = (): void => {
  tooltipVisible.value = null;
};
</script>

<template>
  <div class="placeholders-list">
    <div
      v-for="(item, index) in props.placeholder"
      :key="index"
      class="placeholder-item"
    >
      <div class="placeholder-content">
        <button
          class="copy-button"
          @click="copiarTexto(item.placeholder)"
          title="Copiar"
        >
          <CopyIcon :size="18" />
        </button>

        <div class="placeholder-text">
          {{ item.placeholder }}
        </div>

        <div class="info-icon-container">
          <font-awesome-icon
            :icon="['fas', 'circle-question']"
            class="info-icon"
            :id="'tooltip-trigger-' + index"
            @mouseenter="showTooltip(index)"
            @mouseleave="hideTooltip()"
          />
        </div>

        <BTooltip
          :id="'tooltip-' + index"
          :target="'tooltip-trigger-' + index"
          placement="right"
          triggers="hover"
          custom-class="info-tooltip"
          :show="tooltipVisible === index"
        >
          <div class="tooltip-content">
            <div class="tooltip-description">
              <strong>Descrição:</strong>
              {{ item.description }}
            </div>
            <div class="tooltip-examples">
              <strong>Exemplos:</strong>
              <div class="examples-list">
                <div
                  v-for="(line, lineIndex) in item.examples.split('\n')"
                  :key="lineIndex"
                  class="example-item"
                >
                  {{ line }}
                </div>
              </div>
            </div>
          </div>
        </BTooltip>
      </div>

      <small
        v-if="copiado === item.placeholder"
        class="copy-feedback"
      >
        Copiado!
      </small>
    </div>
  </div>
</template>

<style lang="css" scoped>
.placeholders-list {
  width: 100%;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  overflow: hidden;
}

.placeholder-item {
  padding: 10px 12px;
  border-bottom: 1px solid #e9ecef;
  position: relative;
}

.placeholder-item:last-child {
  border-bottom: none;
}

.placeholder-item:nth-child(odd) {
  background-color: rgba(0, 0, 0, 0.03);
}

.placeholder-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.placeholder-text {
  font-family: monospace;
  font-size: 14px;
  padding: 4px;
  border-radius: 4px;
  background-color: rgba(0, 0, 0, 0.04);
  flex-grow: 1;
}

.info-icon-container {
  display: flex;
  align-items: center;
}

.info-icon {
  color: #6c757d;
  cursor: help;
  font-size: 16px;
}

.info-icon:hover {
  color: #0d6efd;
}

.copy-button {
  background: none;
  border: none;
  cursor: pointer;
  color: #0d6efd;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.copy-button:hover {
  background-color: rgba(13, 110, 253, 0.1);
  color: #0d6efd;
}

.copy-feedback {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #198754;
  background-color: rgba(25, 135, 84, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  animation: fadeIn 0.3s;
}

:deep(.info-tooltip) {
  max-width: 300px;
  padding: 10px;
  background-color: #fff;
  border: 1px solid #dee2e6;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  color: #212529;
}

.tooltip-content {
  text-align: left;
}

.tooltip-description {
  margin-bottom: 8px;
}

.examples-list {
  margin-top: 4px;
  border-left: 3px solid #e9ecef;
  padding-left: 10px;
}

.example-item {
  padding: 2px 0;
  font-family: monospace;
  font-size: 13px;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
