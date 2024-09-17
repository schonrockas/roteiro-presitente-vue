<script setup lang="ts">
import { RoteiroSlide } from '@/models/slideFactory';


export interface SlideProps {
    slide: RoteiroSlide,
    conteudo: string
}
defineProps<SlideProps>();

</script>

<template>
    <div class="slide">
        <h2 class="slide-title">{{ slide.titulo }}</h2>
        <h2 v-if="slide.proposicaoSlide?.tituloSessao" class="titulo-sessao">{{ slide.proposicaoSlide?.tituloSessao }} </h2>
        <h4 v-if="slide.proposicaoSlide?.tituloSubsessao" class="titulo-subsessao"><strong>{{ slide.proposicaoSlide?.tituloSubsessao }}</strong></h4>
        <h4 v-if="slide.proposicaoSlide?.nomeProposicao" class="nome-proposicao"><strong>{{ slide.proposicaoSlide?.nomeProposicao }}</strong></h4>
        <p  v-if="slide.proposicaoSlide?.ementa">{{ slide.proposicaoSlide?.ementa }}</p>
        <h3 v-if="slide.proposicaoSlide?.labelCampoOrdemDia" class="nome-proposicao"><strong>{{ slide.proposicaoSlide?.labelCampoOrdemDia }}</strong></h3>
        <h3 v-if="slide.procedimentalSlide?.txtProcedimental" class="nome-proposicao"><strong>{{ slide.procedimentalSlide?.txtProcedimental }}</strong></h3>
        <h4 v-if="slide.procedimentalSlide?.labelCampoProcedimental" class="label-campo"><strong>{{ slide.procedimentalSlide?.labelCampoProcedimental }}</strong></h4>
        <h3 v-if="slide.votacaoNominalSlide?.txtProcedimentalPai" class="nome-proposicao"><strong>{{ slide.votacaoNominalSlide?.txtProcedimentalPai }}</strong></h3>
        <h3 v-if="slide.votacaoNominalSlide?.txtProcedimental" class="nome-proposicao"><strong>{{ slide.votacaoNominalSlide?.txtProcedimental }}</strong></h3>
        <h4 v-if="slide.votacaoNominalSlide?.labelCampoProcedimental" class="label-campo"><strong>{{ slide.votacaoNominalSlide?.labelCampoProcedimental }}</strong></h4>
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
.label-campo {
    font-size: 1.25em;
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