<script setup lang="ts">
import { ref } from 'vue';

const isEditando = ref(false);
const textoEditavel = defineModel<string>({required: true});

const toggleEdicao = () => {
    isEditando.value = !isEditando.value;
}
    
</script>

<template>
    <div>
        <BFormInput
        class="label"
            v-if="isEditando"
            v-model="textoEditavel"
            @blur="toggleEdicao"
            @keyup.enter="toggleEdicao"
        />
        <span v-else @click="toggleEdicao" class="label"> {{ textoEditavel }}</span>
    </div>
   
    

</template>

<style scoped>
</style>