<script setup lang="ts">
import { Procedimental } from '@/models/roteiro';
import CollapseWrapper from "@/components/CollapseWrapper.vue";
import SecaoDocumento from "@/components/SecaoDocumento.vue";
import { defineModel } from 'vue';

const procedimentais = defineModel<Procedimental[]>();

const emit = defineEmits(['blur']);

</script>
<template >
   <CollapseWrapper
        v-for="(procedimental, index) in procedimentais"
        :collapse-id="`collapse-${procedimental?.idItemPastaPlenario}-${index}`"
        :label="procedimental?.descricao">
        <template #conteudo>
          <div class="collapse-content">
            <SecaoDocumento 
                :id="`encaminhamento-${procedimental?.descricao}`"
                titulo="Encaminhamento"
                v-model="procedimental.roteiro.encaminhamento"
                @blur="emit('blur')"
               
            />
            
            <SecaoDocumento 
                :id="`votacao-${procedimental?.descricao}`"
                titulo="Votação"
                v-model="procedimental.roteiro.votacao"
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