<template>
  <div
    v-if="totalSlides > 0"
    class="slide-indicator"
  >
    <div class="slide-indicator-content">
      <!-- Botão Voltar Slide -->
      <button
        class="slide-nav-button"
        title="Slide Anterior (Seta Esquerda)"
        @click="onVoltar"
      >
        <font-awesome-icon
          :icon="['fas', 'chevron-left']"
          size="sm"
        />
      </button>

      <div class="slide-indicator-dot" />
      <span>Slide {{ currentSlide + 1 }}/{{ totalSlides }}</span>

      <!-- Botão Avançar Slide -->
      <button
        class="slide-nav-button"
        title="Próximo Slide (Seta Direita)"
        @click="onProximo"
      >
        <font-awesome-icon
          :icon="['fas', 'chevron-right']"
          size="sm"
        />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  currentSlide: number;
  totalSlides: number;
}>();

const emit = defineEmits(['voltar', 'proximo']);

const onVoltar = (): void => {
  emit('voltar');
};

const onProximo = (): void => {
  emit('proximo');
};
</script>

<style scoped>
.slide-indicator {
  position: fixed;
  left: 10px;
  bottom: 70px;
  z-index: 1000;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  border-radius: 4px;
  padding: 8px 12px;
  font-size: 14px;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.slide-indicator-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.slide-indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #ff5252;
  animation: pulse 2s infinite;
}

.slide-nav-button {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 50%;
  color: white;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: 0.7;
}

.slide-nav-button:hover {
  background: rgba(255, 255, 255, 0.3);
  opacity: 1;
  transform: scale(1.05);
}

.slide-nav-button:active {
  transform: scale(0.95);
}

.slide-nav-button:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.3);
}

@keyframes pulse {
  0% {
    background-color: #ff5252;
    box-shadow: 0 0 0 0 rgba(255, 82, 82, 0.7);
  }
  70% {
    background-color: #ff7676;
    box-shadow: 0 0 0 6px rgba(255, 82, 82, 0);
  }
  100% {
    background-color: #ff5252;
    box-shadow: 0 0 0 0 rgba(255, 82, 82, 0);
  }
}
</style>
