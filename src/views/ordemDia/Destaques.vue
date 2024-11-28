<script setup lang="ts">
import {defineModel} from 'vue';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import Oradores from '@/views/orador/Oradores.vue';
import {RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {Orador} from '@/views/orador/types/Orador';

export interface DestaquesProps {
    uuidSecaoRoteiroEmApresentacao?: string;
    oradores?: Orador[];
    codRoteiro: number;
}

const props = defineProps<DestaquesProps>();

const destaques = defineModel<RoteiroProcedimental[]>({required:true});

export type DestaqueUpdateMsg = {
  indexProcedimental: number;
  uuid: string;
  valor: string;
}

export interface DestaquesEmits {
  (event: 'mudancaItemProcedimental', payload: DestaqueUpdateMsg) : void;
  (event: 'blur') : void;
}

const emit = defineEmits<DestaquesEmits>();

const emitirAtualizacao = (indexProcedimental, uuid, valor) => {
  emit('mudancaItemProcedimental', { indexProcedimental, uuid, valor});
}

const obterOradoresDoDestaque = (labelDestaque: string) => {
  if(props.oradores && props.oradores.length > 0){
    return props.oradores.filter(orador => labelDestaque.includes(orador.nomeDestaque));
  }
  return [];
}

const {estadoSecoesRoteiro} = useEstadoEdicaoSimultanea();


</script>

<template>
  <CollapseWrapper
    v-for="(destaqueRoteiro, index) in destaques"
    :collapse-id="destaqueRoteiro.uuid"
    :isRascunho=false
    :abrir-collapse="uuidSecaoRoteiroEmApresentacao?.includes(destaqueRoteiro.uuid)"
    v-show="destaqueRoteiro.isVisivel"
    :id="destaqueRoteiro.uuid"
    :label="`${destaqueRoteiro.titulo}`">
    <template #conteudo >
      <div class="collapse-content" >

        <SecaoDocumento
          :id="destaqueRoteiro.anuncio.uuid"
          titulo="Anúncio"
          v-show="destaqueRoteiro.anuncio.isVisivel"
          v-model="destaqueRoteiro.anuncio.valor"
          :is-apresentando="uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.anuncio.uuid"
          :msg-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.anuncio.uuid)?.msgEdicao"
          :em-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.anuncio.uuid)?.emEdicao"
          @keyup="() => emitirAtualizacao(index, destaqueRoteiro.anuncio.uuid,
                                destaqueRoteiro.anuncio.valor)"
          @blur="emit('blur')"
        />

        <SecaoDocumento
          :id="destaqueRoteiro.encaminhamento.uuid"
          titulo="Encaminhamento"
          v-show="destaqueRoteiro.encaminhamento.isVisivel"
          v-model="destaqueRoteiro.encaminhamento.valor"
          :is-apresentando="uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.encaminhamento.uuid"
          :msg-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.encaminhamento.uuid)?.msgEdicao"
          :em-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.encaminhamento.uuid)?.emEdicao"
          @keyup="() => emitirAtualizacao(index, destaqueRoteiro.encaminhamento.uuid,
                                destaqueRoteiro.encaminhamento.valor)"
          @blur="emit('blur')"
        />

        <Oradores
          class="mt-2"
          v-show="destaqueRoteiro.encaminhamento.isVisivel"
          :cod-roteiro="codRoteiro"
          v-if="oradores && oradores.length > 0"
          :oradores="obterOradoresDoDestaque(destaqueRoteiro.titulo)"
          :is-apresentando="uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.encaminhamento.uuid"
          tipo="DESTAQUE"
          :labelDestaque="destaqueRoteiro.titulo"
        />

        <SecaoDocumento
          :id="destaqueRoteiro.orientacaoBancada.uuid"
          titulo="Orientação de Bancada"
          v-show="destaqueRoteiro.orientacaoBancada.isVisivel"
          v-model="destaqueRoteiro.orientacaoBancada.valor"
          :is-apresentando="uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.orientacaoBancada.uuid"
          :msg-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.orientacaoBancada.uuid)?.msgEdicao"
          :em-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.orientacaoBancada.uuid)?.emEdicao"
          @keyup="() => emitirAtualizacao(index, destaqueRoteiro.orientacaoBancada.uuid,
                                destaqueRoteiro.orientacaoBancada.valor)"
          @blur="emit('blur')"
        />

        <SecaoDocumento
          :id="destaqueRoteiro.votacao.uuid"
          titulo="Votação"
          v-show="destaqueRoteiro.votacao.isVisivel"
          v-model="destaqueRoteiro.votacao.valor"
          :is-apresentando="uuidSecaoRoteiroEmApresentacao === destaqueRoteiro.votacao.uuid"
          :msg-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.votacao.uuid)?.msgEdicao"
          :em-edicao="estadoSecoesRoteiro
                    .get(destaqueRoteiro.votacao.uuid)?.emEdicao"
          @keyup="() => emitirAtualizacao(index, destaqueRoteiro.votacao.uuid,
                                destaqueRoteiro.votacao.valor)"
          @blur="emit('blur')"
        />

      </div>
    </template>
  </CollapseWrapper>
</template>

<style scoped>
:deep .botao-accordion {
  border: 1px ;
  background-color: #f9f9f9;
  padding: 10px;
  border-left: 4px solid #507c3f;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);  /* Example: Change box shadow */
  font-size: 16px;
  font-weight: bold;
  color: black;
}

:deep .seta-accordion {
  color: #141414;
}

.collapse-content {
  border-left: 4px solid #507c3f;
  padding: 10px;
}

</style>