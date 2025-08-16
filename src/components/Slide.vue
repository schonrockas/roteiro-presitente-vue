<script setup lang="ts">
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {Orador} from '@/views/orador/types/Orador';
import {BTable, TableFieldRaw} from 'bootstrap-vue-next';
import {computed} from 'vue';

export interface SlideProps {
  slide: SecaoRoteiro;
}

const props = defineProps<SlideProps>();

const {roteiroEmEdicao} = useRoteiroStore();

const proposicoes = computed(() => {
  return roteiroEmEdicao.getProposicoesIndex();
});

const roteiroProposicao = computed(() => {
  for (const proposicao of proposicoes.value.values()) {
    if (props.slide.uuid.includes(proposicao.roteiro.uuid)) {
      return proposicao.roteiro;
    }
  }
  return null;
});

const oradoresAFavor = computed(() => {
  if (props.slide.tipoListaOrador && roteiroProposicao.value) {
    return roteiroProposicao.value.oradores[
      props.slide.tipoListaOrador
    ]?.filter((orador) => orador.indFavoravelProposicao);
  }

  return [];
});

const oradoresContra = computed(() => {
  if (props.slide.tipoListaOrador && roteiroProposicao.value) {
    return roteiroProposicao.value.oradores[
      props.slide.tipoListaOrador
    ]?.filter((orador) => !orador.indFavoravelProposicao);
  }

  return [];
});

const camposOradores: Exclude<TableFieldRaw<Orador>, string>[] = [
  {key: 'nomeOradorFormatado', label: 'Oradores', sortable: false},
  {key: 'isChamado', label: 'Chamado', sortable: false},
  {key: 'isFalou', label: 'Falou', sortable: false},
];
</script>

<template>
  <div class="slide">
    <div
      class="slide-content"
      v-html="slide.valor"
    />
    <div
      v-if="slide.tipoListaOrador"
      class="d-flex flex-wrap"
    >
      <div class="table-column col-12 col-md-6 mb-4">
        <div class="table-responsive">
          <BTable
            :items="oradoresAFavor"
            :fields="camposOradores"
            :variant="'info'"
          >
            <template #head(nomeOradorFormatado)>
              {{ 'A favor:' }}
            </template>
            <template #cell(isChamado)="data">
              <p
                v-if="data.item.isChamado"
                :disabled="true"
              >
                ✔️
              </p>
            </template>
            <template #cell(isFalou)="data">
              <p
                v-if="data.item.isFalou"
                :disabled="true"
              >
                ✔️
              </p>
            </template>
          </BTable>
        </div>
      </div>
      <div class="table-column col-12 col-md-6 mb-4">
        <div class="table-responsive">
          <BTable
            :items="oradoresContra"
            :fields="camposOradores"
            :variant="'danger'"
          >
            <template #head(nomeOradorFormatado)>
              {{ 'Contra:' }}
            </template>
            <template #cell(isChamado)="data">
              <p
                v-if="data.item.isChamado"
                :disabled="true"
              >
                ✔️
              </p>
            </template>
            <template #cell(isFalou)="data">
              <p
                v-if="data.item.isFalou"
                :disabled="true"
              >
                ✔️
              </p>
            </template>
          </BTable>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.slide {
  text-align: center;
  margin-bottom: 20px;
  padding: 20px;
  text-align: left;
  word-wrap: break-word;
  width: 90%;
  margin: 20px auto 0;
}

.slide-content {
  /* Base font size for content without specific formatting */
  font-size: 32px; /* Changed from 1.2em to 32px to match the default editor font size */
  line-height: 1.5;
  text-align: justify;
  margin-left: 20px;
  white-space: pre-wrap;
}

.oradores-table {
  font-size: 0.9em;
  border-collapse: collapse;
  margin-top: 20px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  overflow: hidden;
}

.oradores-table th,
.oradores-table td {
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

.slideshow {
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
  max-height: 100%;
  overflow-y: auto;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.oradores-table {
  width: 100%;
  border-collapse: collapse;
}

.oradores-table th,
.oradores-table td {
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

.sub-table th,
.sub-table td {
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

@media (max-width: 768px) {
  .slide {
    width: 100%;
    padding: 10px;
    margin-top: 10px;
  }

  .slide-content {
    font-size: 1em;
    margin-left: 10px;
  }

  .oradores-table th,
  .oradores-table td {
    padding: 8px;
  }
}
</style>
