<script setup lang="ts">
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import {SecaoRoteiro} from '@/core/secaoRoteiro';
import VisibilidadeElemento from '@/components/VisibilidadeElemento.vue';
import OptionsItemMenu from './OptionsItemMenu.vue';
import { useMenuControlStore } from '@/stores/useMenuControlStore';
import { ref } from 'vue';


const menuControlStore = useMenuControlStore();

export interface ItemSecaoAvulsaNavegacaoProps {
  secoesAvulsas: SecaoRoteiro[];
  codSecaoEmApresentacao?: string;
}

withDefaults(defineProps<ItemSecaoAvulsaNavegacaoProps>(), {
  codSecaoEmApresentacao: '',
});

const emit = defineEmits(['apresentarSecao', 'acordarPai']);

const linkRefs = ref<Record<string, HTMLElement | null>>({});

const setLinkRef = (el: HTMLElement | null, uuid: string): void => {
  if (el) {
    linkRefs.value[uuid] = el;
  }
};

const handleItemClick = (uuid: string): void => {
  const linkElement = linkRefs.value[uuid];
  if (linkElement) {
    (linkElement as HTMLElement).click(); // Certifique-se de que o método `click` está exposto
  }
};

</script>

<template>
  <div v-if="secoesAvulsas && secoesAvulsas.length > 0">
    <div
      v-for="(secao, indexSecao) in secoesAvulsas"
      :key="indexSecao"
    >
      <li
        :id="`item-${secao.uuid}`"
        class="nav-item sub-title flex-container cursor-pointer"
        @click="handleItemClick(secao.uuid)"
      >
        <div
          :class="[secao.uuid == codSecaoEmApresentacao ? 'screen-sharing-div' : menuControlStore.showEditingStates[secao.uuid] ?? false ? 'border-editing' : '']"
          class="secao-avulsa-container d-flex justify-content-between align-items-center"
        >
          <div>
            <VisibilidadeElemento
              v-model="secao.isVisivel"
              :id-secao-roteiro="secao.uuid"
              @acordar-pai="emit('acordarPai');"
            />
            <LinkMenuLateral
              :ref="(el) => setLinkRef(el, secao.uuid)"
              :titulo="`${secao.titulo}`"
              :ancora="`${secao.uuid}`"
              :disabled="!secao.isVisivel"
              :is-apresentando="secao.uuid == codSecaoEmApresentacao"
            />
          </div>
          <small class="secao-avulsa-label">(Seção Avulsa)</small>
          <OptionsItemMenu
            :id="secao.uuid"
            :is-apresentando="secao.uuid == codSecaoEmApresentacao"
            :is-showing-editing-menu="true"
            :is-showing-jump-to-slide-icon="true"
            @apresentar-secao="() => emit('apresentarSecao', secao.uuid)"
          />
        </div>
      </li>
    </div>
  </div>
</template>

<style scoped>
.secao-avulsa-label {
  font-size: 0.675rem;
  color: #6c757d;
  margin-left: 10px;
}

.secao-avulsa-container:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}
.secao-avulsa-container {
  border: 2px solid #b6e7b0;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
