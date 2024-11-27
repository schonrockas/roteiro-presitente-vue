<script setup lang="ts">
import CollapseWrapper from '@/components/CollapseWrapper.vue';
import SecaoDocumento from '@/components/SecaoDocumento.vue';
import {defineModel, onMounted, ref, watch} from 'vue';
import {useEstadoEdicaoSimultanea} from '@/composables/useEstadoEdicaoSimultanea';
import {ProcedimentalEmApresentacao} from '@/composables/useHandleApresentacao';
import {BTable} from 'bootstrap-vue-next';
import Oradores from '@/views/orador/Oradores.vue';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {Procedimental, RoteiroProcedimental} from '@/views/ordemDia/types/Procedimental';
import {Orador} from '@/views/orador/types/Orador';
import {IdsVisibilidade} from '@/models/IdsVisibilidade';

export interface ItemProcedimentalProps {
  procedimentais: Procedimental[];
  procedimentalEmApresentacao?: ProcedimentalEmApresentacao;
  codRoteiro: number;
  oradores?: Orador[]
  codProposicao: number;
  id: string;
  discussao: string;
}


const props = defineProps<ItemProcedimentalProps>();
const store = useRoteiroStore();
const roteiroProcedimental = defineModel<RoteiroProcedimental>({required:true});

export type ProcedimentalUpdatedMsg = {
  codRoteiroProcedimental: number;
  campo: string;
  valor: string;
}

export interface ItemProcedimentalEmits {
  (event: 'mudancaItemProcedimental', payload: ProcedimentalUpdatedMsg) : void;
  (event: 'blur') : void;
}

const emit = defineEmits<ItemProcedimentalEmits>();

const emitirAtualizacao = (codRoteiroProcedimental, campo, valor) => {
  emit('mudancaItemProcedimental', { codRoteiroProcedimental, campo, valor});
}

const {estadoSecoesProcedimentais} = useEstadoEdicaoSimultanea();

const fields = [
  { key: 'autor', label: 'Autores (selecione um)'}
];

const incluirNomeAutor = (texto: string, nomeAutor: string) => {
  const regexLocalAutor = /do\(a\)(\s+[^.]+)(?=\.)?/;

  return texto.replace(regexLocalAutor, (match, p1) => {
    return match.replace(p1, ` ${nomeAutor}`);
  });
}

const onRowSelected = (item) => {
  roteiroProcedimental.value.encaminhamento = incluirNomeAutor(roteiroProcedimental.value.encaminhamento, item.autor);
  emitirAtualizacao(roteiroProcedimental.value.uuid, 'encaminhamento', roteiroProcedimental.value.encaminhamento);
  roteiroProcedimental.value.votacao = incluirNomeAutor(roteiroProcedimental.value.votacao, item.autor);
  emitirAtualizacao(roteiroProcedimental.value.uuid, 'votacao', roteiroProcedimental.value.votacao);

}

const visibilidadesProcedimentais = ref<Record<string, boolean>>({});

watch(() => props.procedimentais, (novoValor) => {
    if(novoValor.length === 1){
      onRowSelected(props.procedimentais[0]);
    }
} );

onMounted(() => {
  if(props.procedimentais.length === 1){
    const nomeAutor = props.procedimentais[0].autor;
    roteiroProcedimental.value.encaminhamento = incluirNomeAutor(roteiroProcedimental.value.encaminhamento, nomeAutor);
    roteiroProcedimental.value.votacao = incluirNomeAutor(roteiroProcedimental.value.votacao, nomeAutor);
  }
  if (!roteiroProcedimental.value.anuncio) {
    roteiroProcedimental.value.anuncio =  props.discussao;
  }
});

</script>
<template >
      <CollapseWrapper :collapse-id="`collapse-${id}`"
                      :isRascunho=false
                       :id="`procedimental-`+id"
                       :abrir-collapse="procedimentalEmApresentacao?.uuidRoteiroProcedimental === roteiroProcedimental.uuid"
                       v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid))"
                       :label="`Requerimento de ${procedimentais[0].tipo}`">
        <template #conteudo>
          <div class="collapse-content">

            <SecaoDocumento
              :id="`anuncio-${id}`"
              titulo="Anúncio"
              v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'anuncio'))"
              v-model="roteiroProcedimental.anuncio"
              :is-apresentando="procedimentalEmApresentacao?.uuidRoteiroProcedimental === roteiroProcedimental.uuid
                              && procedimentalEmApresentacao.campoProcedimental === 'anuncio'"
              :msg-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('anuncio')?.msgEdicao"
              :em-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('anuncio')?.emEdicao"
              @keyup="() => emitirAtualizacao(roteiroProcedimental.uuid,'anuncio',
                              roteiroProcedimental.anuncio)"
              @blur="emit('blur')"
            />

            <BTable :fields="fields"
                     :items="procedimentais"
                      v-show="procedimentais.length > 1 && store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'encaminhamento'))"
                     ref="selectableTable"
                     selectable
                     select-mode="single"
                     responsive="sm"
                     @rowUnselected="onRowSelected">
            </BTable>

            <SecaoDocumento
              :id="`encaminhamento-${id}`"
              titulo="Encaminhamento"
              v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'encaminhamento'))"
              v-model="roteiroProcedimental.encaminhamento"
              :is-apresentando="procedimentalEmApresentacao?.uuidRoteiroProcedimental === roteiroProcedimental.uuid
                              && procedimentalEmApresentacao.campoProcedimental === 'encaminhamento'"
              :msg-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('encaminhamento')?.msgEdicao"
              :em-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('encaminhamento')?.emEdicao"
              @keyup="() => emitirAtualizacao(roteiroProcedimental.uuid,'encaminhamento',
                              roteiroProcedimental.encaminhamento)"
              @blur="emit('blur')"
            />

            <Oradores
              class="mt-2"
              :cod-roteiro="codRoteiro"
              v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'encaminhamento'))"
              v-if="oradores
                        && oradores.length > 0"
              :oradores="oradores"
              :is-apresentando="procedimentalEmApresentacao?.uuidRoteiroProcedimental === roteiroProcedimental.uuid
                              && procedimentalEmApresentacao.campoProcedimental === 'encaminhamento'"
            />

            <SecaoDocumento
              :id="`orientacaoBancada-${id}`"
              titulo="Orientação de Bancada"
              v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'orientacaoBancada'))"
              v-model="roteiroProcedimental.orientacaoBancada"
              :is-apresentando="procedimentalEmApresentacao?.uuidRoteiroProcedimental === roteiroProcedimental.uuid
                              && procedimentalEmApresentacao.campoProcedimental === 'orientacaoBancada'"
              :msg-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('orientacaoBancada')?.msgEdicao"
              :em-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('orientacaoBancada')?.emEdicao"
              @keyup="() => emitirAtualizacao(roteiroProcedimental.uuid,'orientacaoBancada',
                              roteiroProcedimental.orientacaoBancada)"
              @blur="emit('blur')"
            />

            <SecaoDocumento
              :id="`votacao-${id}`"
              titulo="Votação"
              :is-votacao="true"
              v-model="roteiroProcedimental.votacao"
              v-show="store.recuperarVisibilidade(IdsVisibilidade.procedimental(roteiroProcedimental.uuid, 'votacao'))"
              :is-apresentando="procedimentalEmApresentacao?.uuidRoteiroProcedimental === roteiroProcedimental.uuid
                                   && procedimentalEmApresentacao.campoProcedimental === 'votacao'"
              :msg-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('votacao')?.msgEdicao"
              :em-edicao="estadoSecoesProcedimentais
                    .get(roteiroProcedimental.uuid)?.get('votacao')?.emEdicao"
              @keyup="() => emitirAtualizacao(roteiroProcedimental.uuid,'votacao',
                              roteiroProcedimental.votacao)"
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