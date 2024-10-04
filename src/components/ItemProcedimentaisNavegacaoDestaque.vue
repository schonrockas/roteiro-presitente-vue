<script setup lang="ts">
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import VisibilidadeElementoWrapper from '@/components/VisibilidadeElementoWrapper.vue';
import { Procedimental, TipoProcedimental } from '@/models/roteiro';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { computed } from 'vue';

export interface ItemProcedimentaisNavegacaoDestaqueProps {
  procedimentais?: Record<TipoProcedimental, Procedimental[]>;
  tipoProcedimental?: string;
  isApresentando?: boolean;
  enableCollapse: boolean;
  ancora: string;
  titulo: string

}
const props = withDefaults(defineProps<ItemProcedimentaisNavegacaoDestaqueProps>(), {
  tipoProcedimental: ''
});

const emit = defineEmits(['apresentarSecao']);

const procedimentaisFiltrados = computed(() => {
  if (props.procedimentais && props.tipoProcedimental) {
    return props.procedimentais[props.tipoProcedimental as TipoProcedimental] || [];
  }
  return [];
});

</script>

<template>
  <div v-if="procedimentaisFiltrados.length > 0">
    <div v-for="(secao, indexSecao) in procedimentaisFiltrados" :key="indexSecao">
      <div class="nav-item sub-title flex-container">
        <LinkGroup :enabledCollapse="enableCollapse" :abrir-collapse="true">
          <template v-slot:link-pai>
            <VisibilidadeElementoWrapper :id="`${secao.codArquivoAutenticado}`" :titulo="secao.descSituacao" />
            <LinkMenuLateral id="" @click="" :titulo="secao.labelDestaque" :ancora="ancora + '-'  + secao.codArquivoAutenticado" />
            <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']" :is-apresentando="isApresentando"
              @click="emit('apresentarSecao')" />
          </template>
          <div style="padding-left: 20px;">
            <div :class="{ 'screen-sharing-div': procedimentaisFiltrados[0].codArquivoAutenticado == tipoProcedimental }"
            class="secao-avulsa-container filho d-flex justify-content-between align-items-center">

            <VisibilidadeElementoWrapper :id="`encaminhamento-${secao.codArquivoAutenticado}`"
              :titulo="procedimentaisFiltrados[0].descricao" />

            <LinkMenuLateral id="" :titulo="`Encaminhamento`"
              :ancora="`itemProcedimentalEnc/` + ancora + `-${secao.codArquivoAutenticado}`"
              :is-apresentando="procedimentaisFiltrados[0].codArquivoAutenticado == `votacao-${procedimentaisFiltrados[0].codArquivoAutenticado}`" />
            <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']"
              :class="[procedimentaisFiltrados[0].codArquivoAutenticado == procedimentaisFiltrados[0].codArquivoAutenticado ? 'apresentando' : 'oculto']"
              @click="emit('apresentarSecao', procedimentaisFiltrados[0].codArquivoAutenticado)" />
          </div>


                <div :class="{ 'screen-sharing-div': procedimentaisFiltrados[0].codArquivoAutenticado == tipoProcedimental }"
                class="secao-avulsa-container d-flex justify-content-between align-items-center">
                <div>
                  <VisibilidadeElementoWrapper :id="`votacao-${secao.codArquivoAutenticado}`" :titulo="procedimentaisFiltrados[0].descricao" />
                  <LinkMenuLateral id="" :titulo="`Votação`"
                    :ancora="`itemProcedimentalVot/` + ancora + `-${secao.codArquivoAutenticado}`"
                    :is-apresentando="procedimentaisFiltrados[0].codArquivoAutenticado == `votacao-${procedimentaisFiltrados[0].codArquivoAutenticado}`"
                    :enabledCollapse="enableCollapse" />
                  <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']"
                    :class="[procedimentaisFiltrados[0].codArquivoAutenticado == `${procedimentaisFiltrados[0].codArquivoAutenticado}` ? 'apresentando' : 'oculto']"
                    @click="emit('apresentarSecao', procedimentaisFiltrados[0].codArquivoAutenticado)" />
                </div>
            </div>
          </div>
        </LinkGroup>
      </div>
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
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
  background-color: #f8f9fa;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>