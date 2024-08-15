<script setup lang="ts">
import { Procedimental } from '@/models/roteiro';
import CollapseWrapper from "@/components/CollapseWrapper.vue";

const procedimental = defineModel<Procedimental>();

// export interface ItemProcedimentalProp {
//     procedimental: Procedimental
// }

// const props = defineProps<ItemProcedimentalProp>();


</script>
<template >
   <CollapseWrapper
        :collapse-id="`collapse-1`" 
        :label="procedimental?.descricao">
        <template #conteudo>
            <SecaoDocumento 
                :id="`encaminhamento-${procedimental?.descricao}`"
                titulo="Encaminhamento"
                v-model="procedimental.roteiro.encaminhamento"
               
            />
            
            <SecaoDocumento 
                :id="`votacao-${procedimental?.descricao}`"
                titulo="Votação"
                v-model="procedimental.roteiro.votacao"
                
            />
        </template>
    </CollapseWrapper>
</template>

<style scoped>
.focus-paragraph {
  background-color: #f9f9f9;
  padding: 10px;            
  border-left: 4px solid #007BFF;
  border-radius: 4px;       
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); 
}

::v-deep .botao-accordion {
  border: 2px ;
  background-color: #f9f9f9;
  padding: 10px;            
  border-left: 4px solid #007BFF;
  border-radius: 4px;       
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);  /* Example: Change box shadow */
  font-size: 16px; 
  font-weight: bold;
  color: black;
}

::v-deep .seta-accordion {
  color: #141414;
}

</style>