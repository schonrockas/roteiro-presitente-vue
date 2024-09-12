<script setup lang="ts">
defineProps<{
    titulo: string;
    subtitulo?: string;
    conteudo: string;
}>();
</script>

<template>
    <div class="slide">
        <h2 class="slide-title">{{ titulo }}</h2>
        <h3 v-if="subtitulo" class="slide-subtitle">{{ subtitulo }}</h3>
        <div class="slide-content">
            <p>{{ conteudo }}</p>
        </div>
    </div>
</template>

<style scoped>
.slide {
    text-align: center;
    margin-bottom: 20px;
    text-align: left;
}

.slide-title {
    font-size: 2.5em;
    text-align: center;
    margin-bottom: 10px;
}

.slide-subtitle {
    font-size: 1.2em;
    color: #666;
    text-align: center;
    margin-bottom: 20px;
}

.slide-content {
    padding-top: 20px;
    font-size: 1.2em;
    line-height: 1.5;
    text-align: justify;
    margin-left: 20px;
}
</style>