<script setup lang="ts">
import AutocompleteAsync, {
    SelectOption,
} from '@/components/AutocompleteAsync.vue';

export interface SeletorReuniaoProps {
    codOrgao: number | null;
}

defineProps<SeletorReuniaoProps>();

const emit = defineEmits(['atualizarReuniao']);

const reuniaoOption = defineModel<SelectOption | null>({ required: true });
</script>

<template>
    <div class="card mt-4 p-2">
        <div class="d-flex justify-content-between align-items-center">
            <h5 class="card-title mb-0">
                Sessão/Reunião
            </h5>
            <small class="text-muted d-flex align-items-center">
                <font-awesome-icon :icon="['fa', 'circle-info']" class="me-1" />
                Formato: dd-mm-aaaa
            </small>
        </div>
        <div class="card-body">
            <AutocompleteAsync v-if="codOrgao !== null" id="plenario-reuniao" v-model="reuniaoOption"
                :api-url="`/v1/reunioes/${codOrgao}/selectOptions`" @selecionado="() => emit('atualizarReuniao')" />
            <div v-else class="text-muted">
                Selecione uma comissão primeiro para carregar as reuniões disponíveis.
            </div>
        </div>
    </div>
</template>
