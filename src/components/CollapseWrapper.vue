<script setup lang="ts">
import {computed, ref} from 'vue';
import {useScrollingStore} from '@/stores/useScrollingStore';
import {useRoteiroStore} from '@/stores/useRoteiroStore';
import {useCustomToast} from '@/utils/messageToast';

export interface CollapseWrapperProps {
      label: string;
      abrirCollapse?:boolean;
      id:string;
      isRascunho: boolean;
  }


  const props = defineProps<CollapseWrapperProps>() ;

  const {isIdSelected} = useScrollingStore();

  const emit = defineEmits(['hide','show', 'shown', 'removerProposicao']);

  const removerEspacoesEmBranco = (valor : string) => {
    return valor.replace(/\s/g, "");
  }

  const collapseFechado = () => {
    emit('hide', props.id)
  }

  const enviarEventoShowFinalizado = () => {
    emit('shown', props.id);
  }

  const collapseAberto = () => {
    emit('show', props.id);
  }

  const visibilidadeBotao = ref<boolean>(false);

  const visivel = computed(() => {
    return props.abrirCollapse || isIdSelected(props.id) || visibilidadeBotao;
  });


  const toggleVisibilidadeBotao = () => {
    visibilidadeBotao.value = !visibilidadeBotao.value;
  }


  

</script>

<template>
  <div class="accordion">
    <BCard no-body class="mb-2">
      <BCardHeader header-tag="header" class="p-0" role="tab" :id="`anchor-${id}`">
        <div class="d-flex align-items-center">
          <!-- Botão de exclusão -->
          <BButton
            v-if="isRascunho"
            variant="link"
            class="botao-excluir rounded-pill p-0 me-2"
            @click="$emit('removerProposicao')"
          >
            <font-awesome-icon
              :icon="['fas', 'trash-can']"
              alt="Excluir roteiro"
              title="Excluir"
              style="color: #dc3505;"
            />
          </BButton>

          <!-- Botão principal do accordion -->
          <BButton
            block
            variant="success"
            @click="toggleVisibilidadeBotao"
            class="botao-accordion p-2 flex-grow-1"
            :id="`btn-dados-${removerEspacoesEmBranco(label)}`"
          >
            <div class="d-flex justify-content-between align-items-center">
              <span>{{ label }}</span>
              <font-awesome-icon
                v-if="visivel"
                icon="fas fa-chevron-down"
                class="when-open float-right seta-accordion pt-1"
                alt="Seta fechar collapse"
                title="Fechar"
              />
              <font-awesome-icon
                v-if="!visivel"
                icon="fas fa-chevron-right"
                class="when-closed float-right seta-accordion pt-1"
                alt="Seta abrir collapse"
                title="Abrir"
              />
            </div>
          </BButton>
        </div>
      </BCardHeader>
      <BCollapse
        @show="collapseAberto"
        @shown="enviarEventoShowFinalizado"
        @hide="collapseFechado"
        :id="id"
        role="tabpanel"
        v-model="visivel"
      >
        <slot name="conteudo"></slot>
      </BCollapse>
    </BCard>
  </div>
</template>


<style scoped>

.botao-accordion {
  border: 2px solid var(--blue-warm-vivid-blue-warm-vivid-70, #507c3f);
  box-shadow: 0px 3px 6px 0px rgba(19, 81, 180, 0.16);
  color: #FFF;
  text-align: var(--spacing-horizontal-left);
  display: inline-block;
  background-color: #507c3f;
  font-size: 14px;
  width: 100%;
  font-style: normal;
  font-weight: 600;
  line-height: normal;
}

.collapsed > div > .when-open,
.not-collapsed > div > .when-closed {
  display: none;
}

.seta-accordion {
  color: #FFF;
}

.accordion > .card {
  border: none;
}

.align-items-center{
  background-color: transparent;
}


.botao-excluir {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 30px; 
  width: 30px; 
  background-color: transparent;
  border: none;
  padding: 0;
  margin: 0;
  cursor: pointer;
}

.botao-excluir font-awesome-icon {
  margin: auto;
}


</style>