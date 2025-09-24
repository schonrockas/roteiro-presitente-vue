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
        <h5 class="card-title">Sessão/Reunião</h5>
        <div class="card-body">
            <AutocompleteAsync v-if="codOrgao !== null" id="plenario-reuniao" v-model="reuniaoOption"
                :api-url="`/v1/reunioes/${codOrgao}/selectOptions`" @selecionado="() => emit('atualizarReuniao')" />
            <div v-else class="text-muted">
                Selecione uma comissão primeiro para carregar as reuniões disponíveis.
            </div>
        </div>
    </div>
</template>
