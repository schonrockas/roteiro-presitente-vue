<script setup lang="ts">
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import VisibilidadeElementoWrapper from '@/components/VisibilidadeElementoWrapper.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {ProcedimentalEmApresentacao} from '@/composables/useHandleApresentacao';
import {computed} from 'vue';
import LinkGroup from '@/components/LinkGroup.vue';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';

export interface ItemProcedimentaisNavegacaoProps {
  roteiroProcedimental: RoteiroProcedimental;
  procedimentalEmApresentacao?: ProcedimentalEmApresentacao;
  enableCollapse: boolean;
  ancora: string;
  titulo: string;
}

const props = defineProps<ItemProcedimentaisNavegacaoProps>();

const store = useRoteiroStore();

export interface ProcedimentalNavegacaoEmits {
  (event: 'apresentarSecao', payload: {idProcedimental: string, campo: string}) : void;
}
const emit = defineEmits<ProcedimentalNavegacaoEmits>();

const isApresentando = computed(() => {
  return props.procedimentalEmApresentacao?.uuidRoteiroProcedimental === props.roteiroProcedimental.uuid;
});


</script>

<template>
  <div v-if="roteiroProcedimental">
    <div class="nav-item sub-title flex-container" :id="`${roteiroProcedimental.uuid}`">
      <LinkGroup :enabledCollapse="enableCollapse" :abrir-collapse="isApresentando">
        <template v-slot:link-pai>
          <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(roteiroProcedimental.uuid)" :titulo="titulo"/>
          <LinkMenuLateral id="" @click="" :titulo="titulo" :ancora="ancora"  />

        </template>
        <div style="padding-left: 20px;">
          <div :class="{ 'screen-sharing-div': isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'anuncio' }"
            class="secao-avulsa-container d-flex justify-content-between align-items-center">
            <div>
            <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'anuncio')"
                                         titulo="Anúncio" />

            <LinkMenuLateral id="" :titulo="`Anúncio`"
                             :ancora="`itemProcedimentalAnunc/` + ancora"
                             :is-apresentando="isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'anuncio'" />
            <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']"
                               :class="[isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'anuncio' ? 'apresentando' : 'oculto']"
                               @click="emit('apresentarSecao', {idProcedimental: roteiroProcedimental.uuid, campo: 'anuncio'})
              " />
          </div>
        </div>
          <div :class="{ 'screen-sharing-div': isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento' }"
               class="secao-avulsa-container filho d-flex justify-content-between align-items-center">

            <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'encaminhamento')"
                                         titulo="Encaminhamento" />

            <LinkMenuLateral id="" :titulo="`Encaminhamento`"
                             :ancora="`itemProcedimentalEnc/` + ancora"
                             :is-apresentando="isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento'" />
            <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']"
                               :class="[isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento' ? 'apresentando' : 'oculto']"
                               @click="emit('apresentarSecao', {idProcedimental: roteiroProcedimental.uuid, campo: 'encaminhamento'})
              " />
          </div>

          <div :class="{ 'screen-sharing-div': isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'orientacaoBancada' }"
            class="secao-avulsa-container filho d-flex justify-content-between align-items-center">

            <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'orientacaoBancada')"
              titulo="Orientação de Bancada" />

            <LinkMenuLateral id="" :titulo="`Orientação de Bancada`"
              :ancora="`orientacaoBancada/` + ancora"
              :is-apresentando="isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'orientacaoBancada'" />
            <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']"
              :class="[isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'orientacaoBancada' ? 'apresentando' : 'oculto']"
              @click="emit('apresentarSecao', {idProcedimental: roteiroProcedimental.uuid, campo: 'orientacaoBancada'})
              " />
          </div>

          <div :class="{ 'screen-sharing-div': isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'votacao' }"
            class="secao-avulsa-container d-flex justify-content-between align-items-center">
            <div>
              <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'votacao')" titulo="Votação" />
              <LinkMenuLateral id="" :titulo="`Votação`"
                :ancora="`itemProcedimentalVot/` + ancora"
                :is-apresentando="isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'votacao'"
                :enabledCollapse="enableCollapse" />
              <font-awesome-icon class="jum-to-slide-icon" :icon="['fa', 'circle-play']"
                :class="[isApresentando && procedimentalEmApresentacao?.campoProcedimental === 'votacao' ? 'apresentando' : 'oculto']"
                @click="emit('apresentarSecao',{idProcedimental: roteiroProcedimental.uuid, campo: 'votacao'})" />
            </div>
          </div>
        </div>
      </LinkGroup>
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
