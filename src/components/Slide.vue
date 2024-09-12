<script setup lang="ts">
import { SlideRoteiro } from '@/models/roteiro';

defineProps<SlideRoteiro>();

</script>

<template>
    <div class="slide">
        <h2 class="slide-title">{{ titulo }}</h2>
        <h2 v-if="tituloSessao" class="titulo-sessao">{{ tituloSessao }} </h2>
        <h4 v-if="tituloSubsessao" class="titulo-subsessao"><strong>{{ tituloSubsessao }}</strong></h4>
        <h4 v-if="nomeProposicao" class="nome-proposicao"><strong>{{ nomeProposicao }}</strong></h4>
        <p  v-if="ementa">{{ ementa }}</p>
        <h3 v-if="labelCampoOrdemDia"><strong>{{ labelCampoOrdemDia }}</strong></h3>
        <div class="slide-content" v-html="conteudo"></div>
    </div>
</template>

<style scoped>
.slide {
    text-align: center;
    margin-bottom: 20px;
    padding: 20px;
    text-align: left;
    word-wrap: break-word;
}

.slide-title {
    font-size: 2.5em;
    text-align: center;
    margin-bottom: 10px;
}

.titulo-sessao {
    font-size: 1.5em;
    text-align: left;
    margin-bottom: 10px;
}

.titulo-subsessao {
    font-size: 1.0em;
    text-align: left;
    color: #ff4d4d;
    margin-bottom: 10px;
}

.nome-proposicao {
    text-align: left;
    font-size: 1.25em;
    text-decoration: underline;
}

.slide-content {
    /* padding-top: 20px; */
    font-size: 1.2em;
    line-height: 1.5;
    text-align: justify;
    margin-left: 20px;
}
</style>