<script setup lang="ts">
import {defineModel, ref} from 'vue';
import {ProcedimentalEmApresentacao} from '@/composables/useHandleApresentacao';
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import Oradores from '@/views/orador/Oradores.vue';
import {Procedimental} from '@/views/ordemDia/types/Procedimental';
import {Orador} from '@/views/orador/types/Orador';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';

export interface DestaquesProps {
    procedimentalEmApresentacao?: ProcedimentalEmApresentacao;
    oradores?: Orador[];
    codRoteiro: number;
}

const props = defineProps<DestaquesProps>();

const destaques = defineModel<Procedimental[]>({required:true});

export type DestaqueUpdateMsg = {
  indexProcedimental: number;
  campo: string;
  valor: string;
}

export interface ItemProcedimentalEmits {
  (event: 'mudancaItemProcedimental', payload: DestaqueUpdateMsg) : void;
  (event: 'blur') : void;
}

const emit = defineEmits<ItemProcedimentalEmits>();
const store = useRoteiroStore();
const emitirAtualizacao = (indexProcedimental, campo, valor) => {
  emit('mudancaItemProcedimental', { indexProcedimental, campo, valor});
}

const visibilidadesProcedimentais = ref<Record<string, boolean>>({});

const {estadoSecoesProcedimentais} = useEstadoEdicaoSimultanea();

const obterOradoresDoDestaque = (labelDestaque: string) => {
  if(props.oradores && props.oradores.length > 0){
    return props.oradores.filter(orador => labelDestaque.includes(orador.nomeDestaque));
  }
  return [];
}

const obterDescricaoDestaque = (destaque) => {
  switch (destaque.descricaoTipoDestaque) {
    
    case '161, I':
    console.log(destaque.descricaoTipoDestaque);
      return `REQUER DESTAQUE PARA VOTAÇÃO EM SEPARADO DO ${destaque.roteiro.anuncio}`;
     
    case '161, II':
      return `REQUER DESTAQUE PARA VOTAÇÃO DA EMENDA DE PLENÁRIO DE Nº ${destaque.roteiro.anuncio}`;
    case '161, IV':
      return `REQUER DESTAQUE DE PREFERÊNCIA PARA ________`;
    default:
      return `Descrição não encontrada para o tipo ${destaque.descricaoTipoDestaque}`;
  }
};

destaques.value.forEach(destaque => {
  destaque.descricao = obterDescricaoDestaque(destaque);
});
</script>

<template>
  <CollapseWrapper
    v-for="(destaque, index) in destaques"
    :collapse-id="`collapse-${destaque.codArquivoAutenticado}`"
    :isRascunho=false
    :abrir-collapse="procedimentalEmApresentacao?.uuidRoteiroProcedimental === destaque.roteiro.uuid"
    v-model="visibilidadesProcedimentais[destaque.roteiro.uuid]"
    v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(destaque.roteiro.uuid, 'ementa'))"
    :id="`${destaque.codArquivoAutenticado}`"
    :label="`${destaque.labelDestaque}`">
    <template #conteudo >
      <div class="collapse-content" >

        <SecaoDocumento
          :id="`anuncio-${destaque.codArquivoAutenticado}`"
          :ancora="`proc-anuncio-${destaque.roteiro.uuid}`"
          titulo="Anúncio"
          v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(destaque.roteiro.uuid, 'anuncio'))"
         v-model="destaque.descricao"
          :is-apresentando=" procedimentalEmApresentacao?.uuidRoteiroProcedimental === destaque.roteiro.uuid
                             && procedimentalEmApresentacao.campoProcedimental === 'anuncio'"
          :msg-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('anuncio')?.msgEdicao"
          :em-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('anuncio')?.emEdicao"
          @keyup="() => emitirAtualizacao(index, 'anuncio',
                                destaque.roteiro.anuncio)"
          @blur="emit('blur')"

        />
        <SecaoDocumento
          :id="`encaminhamento-${destaque.codArquivoAutenticado}`"
          :ancora="`proc-encaminhamento-${destaque.roteiro.uuid}`"
          titulo="Encaminhamento"
          v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(destaque.roteiro.uuid, 'encaminhamento'))"
          v-model="destaque.roteiro.encaminhamento"
          :is-apresentando=" procedimentalEmApresentacao?.uuidRoteiroProcedimental === destaque.roteiro.uuid
                             && procedimentalEmApresentacao.campoProcedimental === 'encaminhamento'"
          :msg-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('encaminhamento')?.msgEdicao"
          :em-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('encaminhamento')?.emEdicao"
          @keyup="() => emitirAtualizacao(index, 'encaminhamento',
                                destaque.roteiro.encaminhamento)"
          @blur="emit('blur')"

        />

        <Oradores
          class="mt-2"
          v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(destaque.roteiro.uuid, 'encaminhamento'))"
          :cod-roteiro="codRoteiro"
          v-if="oradores && oradores.length > 0"
          :oradores="obterOradoresDoDestaque(destaque.labelDestaque)"
          :is-apresentando=" procedimentalEmApresentacao?.uuidRoteiroProcedimental === destaque.roteiro.uuid
                             && procedimentalEmApresentacao.campoProcedimental === 'encaminhamento'"
          :tipo="destaque.tipo"
          :labelDestaque="destaque.labelDestaque"
        />

        <SecaoDocumento
          :id="`orientacaoBancada-${destaque.codArquivoAutenticado}`"
          :ancora="`proc-orientacaoBancada-${destaque.roteiro.uuid}`"
          titulo="Orientação de Bancada"
          v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(destaque.roteiro.uuid, 'orientacaoBancada'))"
          v-model="destaque.roteiro.orientacaoBancada"
          :is-apresentando="procedimentalEmApresentacao?.uuidRoteiroProcedimental === destaque.roteiro.uuid
                              && procedimentalEmApresentacao.campoProcedimental === 'orientacaoBancada'"
          :msg-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('orientacaoBancada')?.msgEdicao"
          :em-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('orientacaoBancada')?.emEdicao"
          @keyup="() => emitirAtualizacao(index,'orientacaoBancada',
                              destaque.roteiro.orientacaoBancada)"
          @blur="emit('blur')"
        />

        <SecaoDocumento
          :id="`votacao-${destaque.codArquivoAutenticado}`"
          :ancora="`proc-votacao-${destaque.roteiro.uuid}`"
          titulo="Votação"
          :is-votacao="true"
          v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(destaque.roteiro.uuid, 'votacao'))"
          v-model="destaque.roteiro.votacao"
          :is-apresentando=" procedimentalEmApresentacao?.uuidRoteiroProcedimental === destaque.roteiro.uuid
                             && procedimentalEmApresentacao.campoProcedimental === 'votacao'"
          :msg-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('votacao')?.msgEdicao"
          :em-edicao="estadoSecoesProcedimentais
                    .get(destaque.roteiro.uuid)?.get('votacao')?.emEdicao"
          @keyup="() => emitirAtualizacao(index, 'votacao',
                                destaque.roteiro.votacao)"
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