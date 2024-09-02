```vue
<script setup lang="ts">
import { ref, watch, nextTick, defineModel } from 'vue';

export interface InputEditavelProps {
    disabled?: boolean
}

const props = withDefaults(defineProps<InputEditavelProps>(),
    {disabled: false}
);

const isEditando = ref(false);
const textoEditavel = defineModel<string>({ required: true });
const inputRef = ref<any>(null);

const toggleEdicao = () => {
    isEditando.value = !isEditando.value;
}

watch(isEditando, async (newVal) => {
    if (newVal) {
        await nextTick(); // Espera até que o DOM seja atualizado
        const inputElement = inputRef.value?.$refs?.input || inputRef.value?.$el?.querySelector('input');
        if (inputElement) {
            inputElement.focus();
            inputElement.select();
        }
    }
});
</script>

<template>
    <div class="input-container">
        <BFormInput
            class="label input-editavel border-transparent"
            v-if="isEditando"
            v-model="textoEditavel"
            @blur="toggleEdicao"
            @keyup.enter="toggleEdicao"
            :disabled="disabled"
            ref="inputRef"
        />
        <span v-else @click="toggleEdicao" class="label input-editavel"> {{ textoEditavel }}</span>
    </div>
</template>

<style scoped>
.input-container {
    display: inline-block;
    width: 100%;
}

.input-editavel {
    width: 100%;
    font-size: 16px;
    padding: 8px;
    box-sizing: border-box;
}

.border-transparent {
    border-color: transparent !important;
}
</style>