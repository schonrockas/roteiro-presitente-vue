```vue
<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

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
            class="label input-editavel"
            v-if="isEditando"
            v-model="textoEditavel"
            @blur="toggleEdicao"
            @keyup.enter="toggleEdicao"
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
</style>