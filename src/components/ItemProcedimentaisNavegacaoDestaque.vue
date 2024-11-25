<script setup lang="ts">
import LinkMenuLateral from '@/components/LinkMenuLateral.vue';
import VisibilidadeElementoWrapper from '@/components/VisibilidadeElementoWrapper.vue';
import {Procedimental} from '@/views/ordemDia/types/Procedimental';
import {ProcedimentalEmApresentacao} from '@/composables/useHandleApresentacao';
import LinkGroup from '@/components/LinkGroup.vue';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';

export interface ItemProcedimentaisNavegacaoDestaqueProps {
  procedimentais: Procedimental[];
  procedimentalEmApresentacao?: ProcedimentalEmApresentacao;
  enableCollapse: boolean;
  ancora: string;
}
const props = defineProps<ItemProcedimentaisNavegacaoDestaqueProps>();

export interface DestaqueNavegacaoEmits {
  (event: 'apresentarSecao', payload: {idProcedimental: string, campo: string}) : void;
}

const emit = defineEmits<DestaqueNavegacaoEmits>();


</script>

<template>
  <div v-if="procedimentais.length > 0">
    <div v-for="(procedimental, indexProcedimental) in procedimentais" :key="indexProcedimental">
      <div class="nav-item sub-title flex-container">
        <LinkGroup :enabledCollapse="enableCollapse"
                   :abrir-collapse="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental"
                   :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'ementa'">
          <template v-slot:link-pai>
            <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'ementa')" :titulo="procedimental.descSituacao" />
            <LinkMenuLateral id="" @click="" :titulo="procedimental.labelDestaque"
                             :ancora="ancora + '-'  + procedimental.codArquivoAutenticado"
                             :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'ementa'"/>
          </template>
          <div style="padding-left: 20px;">
            <div :class="{ 'screen-sharing-div': procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                          && procedimentalEmApresentacao?.campoProcedimental === 'anuncio'}"
                 class="secao-avulsa-container filho d-flex justify-content-between align-items-center">
              <div>
                <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'anuncio')"
                                             :titulo="procedimental.descricao" />
                <LinkMenuLateral id="" :titulo="`Anúncio`"
                                 :ancora="`itemProcedimentalAnun/` + ancora + `-${procedimental.codArquivoAutenticado}`"
                                 :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                    && procedimentalEmApresentacao?.campoProcedimental === 'anuncio'" />
                <JumpToSlideIcon :isApresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                    && procedimentalEmApresentacao?.campoProcedimental === 'anuncio'"
                                 @apresentarSecao="emit('apresentarSecao', {idProcedimental: procedimental.roteiro.uuid, campo: 'anuncio'})" />
              </div>
            </div>
            <div :class="{ 'screen-sharing-div': procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                          && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento'}"
                 class="secao-avulsa-container d-flex justify-content-between align-items-center">
              <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'encaminhamento')"
                                           :titulo="procedimental.descricao" />
              <LinkMenuLateral id="" :titulo="`Encaminhamento`"
                               :ancora="`itemProcedimentalEnc/` + ancora + `-${procedimental.codArquivoAutenticado}`"
                               :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                  && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento'" />
              <JumpToSlideIcon :isApresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                  && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento'"
                               :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento'" />
              <JumpToSlideIcon :isApresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'encaminhamento'"
                               @apresentarSecao="emit('apresentarSecao', {idProcedimental: procedimental.roteiro.uuid, campo: 'encaminhamento'})" />
            </div>
            <div :class="{ 'screen-sharing-div': procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                        && procedimentalEmApresentacao?.campoProcedimental === 'orientacaoBancada' }"
                 class="secao-avulsa-container d-flex justify-content-between align-items-center">
              <div>
                <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'orientacaoBancada')"
                                             :titulo="procedimental.descricao" />
                <LinkMenuLateral id="" :titulo="`Orientação de Bancada`"
                                 :ancora="`orientacaoBancada/` + ancora + `-${procedimental.codArquivoAutenticado}`"
                                 :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'orientacaoBancada'"
                                 :enabledCollapse="enableCollapse" />
                <JumpToSlideIcon :isApresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'orientacaoBancada'"
                               @apresentarSecao="emit('apresentarSecao', {idProcedimental: procedimental.roteiro.uuid, campo: 'orientacaoBancada'})" />
              </div>
            </div>
            <div :class="{ 'screen-sharing-div': procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                        && procedimentalEmApresentacao?.campoProcedimental === 'votacao' }"
                 class="secao-avulsa-container d-flex justify-content-between align-items-center">
              <div>
                <VisibilidadeElementoWrapper :id="IdsVisibilidade.procedimental(procedimental.roteiro.uuid, 'votacao')"
                                             :titulo="procedimental.descricao" />
                <LinkMenuLateral id="" :titulo="`Votação`"
                                 :ancora="`itemProcedimentalVot/` + ancora + `-${procedimental.codArquivoAutenticado}`"
                                 :is-apresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'votacao'"
                                 :enabledCollapse="enableCollapse" />
                <JumpToSlideIcon :isApresentando="procedimental.roteiro.uuid === procedimentalEmApresentacao?.uuidRoteiroProcedimental
                                && procedimentalEmApresentacao?.campoProcedimental === 'votacao'"
                               @apresentarSecao="emit('apresentarSecao', {idProcedimental: procedimental.roteiro.uuid, campo: 'votacao'})" />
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