<script setup lang="ts">
import { Procedimental } from '@/models/roteiro';
import CollapseWrapper from "@/components/CollapseWrapper.vue";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import { defineModel } from 'vue';
import { useEstadoEdicaoSimultanea } from '@/composables/useEstadoEdicaoSimultanea';
import { ProcedimentalEmApresentacao } from '@/composables/useHandleApresentacao';

export interface ItemProcedimentalProps {
  procedimentalEmApresentacao?: ProcedimentalEmApresentacao;
}

defineProps<ItemProcedimentalProps>();

const procedimentais = defineModel<Procedimental[]>();

const emit = defineEmits(['blur', 'mudancaItemProcedimental']);

const emitirAtualizacao = (indexProcedimental,campo, valor) => {
  emit('mudancaItemProcedimental', {indexProcedimental, campo, valor});
}

const {estadoSecoesProcedimentais} = useEstadoEdicaoSimultanea();

</script>
<template >
   <CollapseWrapper
        v-for="(procedimental, index) in procedimentais"
        :collapse-id="`collapse-${procedimental?.codArquivoAutenticado}-${index}`"
        :abrir-collapse="procedimentalEmApresentacao?.codProcedimental === procedimental.codArquivoAutenticado"
        :label="procedimental?.descricao">
        <template #conteudo>
          <div class="collapse-content">
            <SecaoDocumento
                :id="`encaminhamento-${procedimental?.codArquivoAutenticado}`"
                titulo="Encaminhamento"
                v-model="procedimental.roteiro.encaminhamento"
                :is-apresentando=" !procedimentalEmApresentacao?.codProcedimentalVotacaoNominal
                                    && procedimentalEmApresentacao?.codProcedimental === procedimental.codArquivoAutenticado 
                                   && procedimentalEmApresentacao.campoProcedimental === 'encaminhamento'"
                :msg-edicao="estadoSecoesProcedimentais
                    .get(procedimental?.codArquivoAutenticado)?.get('encaminhamento')?.msgEdicao"
                :em-edicao="estadoSecoesProcedimentais
                    .get(procedimental?.codArquivoAutenticado)?.get('encaminhamento')?.emEdicao"
                @keyup="() => emitirAtualizacao(index, 'encaminhamento', 
                                procedimental.roteiro.encaminhamento)"
                @blur="emit('blur')"
               
            />
            
            <SecaoDocumento 
                :id="`votacao-${procedimental?.codArquivoAutenticado}`"
                titulo="Votação"
                v-model="procedimental.roteiro.votacao"
                :is-apresentando=" !procedimentalEmApresentacao?.codProcedimentalVotacaoNominal
                                   && procedimentalEmApresentacao?.codProcedimental === procedimental.codArquivoAutenticado 
                                   && procedimentalEmApresentacao.campoProcedimental === 'votacao'"
                :msg-edicao="estadoSecoesProcedimentais
                    .get(procedimental?.codArquivoAutenticado)?.get('votacao')?.msgEdicao"
                :em-edicao="estadoSecoesProcedimentais
                    .get(procedimental?.codArquivoAutenticado)?.get('votacao')?.emEdicao"
                @keyup="() => emitirAtualizacao(index, 'votacao', 
                                procedimental.roteiro.votacao)"
                @blur="emit('blur')"
                
            />
            <ItemProcedimental
               v-if="procedimental.votacoesNominal"
               :procedimental-em-apresentacao="{codProcedimental: procedimentalEmApresentacao?.codProcedimentalVotacaoNominal, 
                campoProcedimental: procedimentalEmApresentacao?.campoProcedimental}"  
               v-model="procedimental.votacoesNominal"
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