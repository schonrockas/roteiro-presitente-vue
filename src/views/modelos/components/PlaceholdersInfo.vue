<script setup lang="ts">
import {BTooltip} from 'bootstrap-vue-next';
import PlaceholdersTable from './PlaceholdersTable.vue';
import {Placeholder} from '../domain/ProposicaoPlaceholders';

defineProps<{
  placeholders: Placeholder[];
}>();
</script>

<template>
  <div>
    <div class="row">
      <div class="col-4">
        <font-awesome-icon
          id="tooltip-icon"
          :icon="['fas', 'circle-question']"
        />
        <BTooltip
          show
          target="tooltip-icon"
          placement="right"
        >
          <template #title>
            <div>
              <p>
                Pra que as informações das proposições sejam substituídas
                dinamicamente os seguintes placeholders devem ser utilizados:
              </p>
            </div>
          </template>
        </BTooltip>
      </div>
    </div>
    <div class="row">
      <div class="col-4">
        <PlaceholdersTable :placeholder="placeholders" />
      </div>
    </div>
  </div>
</template>
