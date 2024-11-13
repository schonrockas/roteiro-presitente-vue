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
        <div class="slide-content" v-html="conteudo"></div>
    </div>
</template>


<style>
.slide {
    text-align: center;
    margin-bottom: 20px;
    padding: 20px;
    text-align: left;
    word-wrap: break-word;
}

.slide-content {
    font-size: 1.2em;
    line-height: 1.5;
    text-align: justify;
    margin-left: 20px;
    white-space: pre-wrap;
}

.oradores-table {
    width: 100%;
    font-size: 0.9em;
    border-collapse: collapse;
    margin-top: 20px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    overflow: hidden;
}

.oradores-table th, .oradores-table td {
    border: 1px solid #ddd;
    padding: 12px;
    text-align: left;
    background-color: #fff;
}

.oradores-table th {
    background-color: #d3d3d3; /* Cinza claro */
    color: #333;
    font-weight: bold;
    text-transform: uppercase;
}

.oradores-table tr:nth-child(even) {
    background-color: #f9f9f9;
}

.oradores-table tr:hover {
    background-color: #f1f1f1;
}

.orador-info {
    font-size: 1em;
    color: #333;
    line-height: 1.5;
}

.orador-info.a-favor {
    background-color: #e6ffe6; /* Verde pastel */
}

.orador-info.contra {
    background-color: #ffe6e6; /* Vermelho pastel */
}

.orador-info {
    font-size: 1em;
    color: #333;
    line-height: 1.5;
}

.orador-info.a-favor {
    background-color: #e6ffe6; /* Verde pastel */
}

.orador-info.contra {
    background-color: #ffe6e6; /* Vermelho pastel */
}

.slideshow{
    max-height: 400px;
    overflow-y: auto;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.slideshow::-webkit-scrollbar {
    width: 12px; /* Largura da barra de rolagem */
}

.slideshow::-webkit-scrollbar-track {
    background: #f1f1f1; /* Cor do fundo da barra de rolagem */
    border-radius: 8px;
}

.slideshow::-webkit-scrollbar-thumb {
    background-color: #bdb3b3; /* Cor da barra de rolagem */
    border-radius: 8px;
    border: 3px solid #f1f1f1; /* Espaço ao redor da barra de rolagem */
}

.slideshow::-webkit-scrollbar-thumb:hover {
    background-color: #cbd3d8; /* Cor da barra de rolagem ao passar o mouse */
}

.oradores-table-container {
    max-height: 400px;
    overflow-y: auto;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.oradores-table {
    width: 100%;
    border-collapse: collapse;
}

.oradores-table th, .oradores-table td {
    border: 1px solid #ddd;
    padding: 12px;
    text-align: left;
    background-color: #fff;
}

.oradores-table th {
    background-color: #d3d3d3; /* Cinza claro */
    color: #333;
    font-weight: bold;
    text-transform: uppercase;
}

.oradores-table tr:nth-child(even) {
    background-color: #f9f9f9;
}

.oradores-table tr:hover {
    background-color: #f1f1f1;
}

.orador-info {
    font-size: 1em;
    color: #333;
    line-height: 1.5;
}

.orador-info.a-favor {
    background-color: #e6ffe6; /* Verde pastel */
}

.orador-info.contra {
    background-color: #ffe6e6; /* Vermelho pastel */
}

.sub-table {
    width: 100%;
    border-collapse: collapse;
}

.sub-table th, .sub-table td {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: left;
    background-color: #fff;
}

.sub-table th {
    background-color: #f2f2f2;
    color: #333;
    font-weight: bold;
}

.sub-table td {
    text-align: center;
}

.oradores-table-container::-webkit-scrollbar {
    width: 12px; /* Largura da barra de rolagem */
}

.oradores-table-container::-webkit-scrollbar-track {
    background: #f1f1f1; /* Cor do fundo da barra de rolagem */
    border-radius: 8px;
}

.oradores-table-container::-webkit-scrollbar-thumb {
    background-color: #bdb3b3; /* Cor da barra de rolagem */
    border-radius: 8px;
    border: 3px solid #f1f1f1; /* Espaço ao redor da barra de rolagem */
}

.oradores-table-container::-webkit-scrollbar-thumb:hover {
    background-color: #cbd3d8; /* Cor da barra de rolagem ao passar o mouse */
}
</style>