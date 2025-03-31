<script setup lang="ts">
import {ref} from 'vue';
import {BCollapse} from 'bootstrap-vue-next';

export interface CollapsibleCardProps {
  title: string;
  initiallyExpanded?: boolean;
  expandedText?: string;
  collapsedText?: string;
  cardClass?: string;
  headerClass?: string;
  bodyClass?: string;
}

const props = withDefaults(defineProps<CollapsibleCardProps>(), {
  initiallyExpanded: true,
  expandedText: 'Recolher',
  collapsedText: 'Expandir',
  cardClass: '',
  headerClass: '',
  bodyClass: '',
});

const isCollapsed = ref(!props.initiallyExpanded);

const toggleCollapse = (): void => {
  isCollapsed.value = !isCollapsed.value;
};
</script>

<template>
  <div
    class="card shadow-sm mb-4"
    :class="cardClass"
  >
    <div
      class="card-header bg-light d-flex justify-content-between align-items-center"
      role="button"
      :class="headerClass"
      @click="toggleCollapse"
    >
      <h4 class="mb-0">{{ title }}</h4>
      <button class="btn btn-sm btn-link text-decoration-none">
        <span v-if="isCollapsed">
          <font-awesome-icon icon="chevron-down" />
          {{ collapsedText }}
        </span>
        <span v-else>
          <font-awesome-icon icon="chevron-up" />
          {{ expandedText }}
        </span>
      </button>
    </div>
    <BCollapse :model-value="!isCollapsed">
      <div
        class="card-body"
        :class="bodyClass"
      >
        <slot />
      </div>
    </BCollapse>
  </div>
</template>

<style scoped>
.card {
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.125);
}

.card-header {
  border-bottom: 1px solid rgba(0, 0, 0, 0.125);
  padding: 0.75rem 1.25rem;
}

.card-header[role='button'] {
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
}

.card-header[role='button']:hover {
  background-color: #e9ecef;
}
</style>
