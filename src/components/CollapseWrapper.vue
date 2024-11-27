<script setup lang="ts">
import {computed, ref} from 'vue';
import {useScrollingStore} from '@/stores/useScrollingStore';
import { useRoteiroStore } from '@/stores/useRoteiroStore';
import { useCustomToast } from '@/utils/messageToast';

export interface CollapseWrapperProps {
      label: string;
      abrirCollapse?:boolean;
      id:string;
      isRascunho: boolean;
      indexSessao: number;
      indexSubsessao: number;
      indexProposicao: number;
  }


  const props = defineProps<CollapseWrapperProps>() ;

  const {isIdSelected} = useScrollingStore();


  const visivel = defineModel<boolean>();
  const store = useRoteiroStore();
  const msg = useCustomToast();
  const emit = defineEmits(['hide','show', 'shown']);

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


  const removerProposicao = (indexSessao: number, indexSubsessao: number, indexProposicao: number) => {
  store.roteiroEmEdicao.ordemDia[indexSessao].subsessao[indexSubsessao].proposicoes.splice(indexProposicao, 1);
  msg.showSuccess('Proposição removida com sucesso.');
};

</script>

<template>
  <div class="accordion">
    <BCard no-body class="mb-2">
      <BCardHeader header-tag="header" class="p-0" role="tab" :id="`anchor-${id}`">
        <BButton block variant="success" @click="toggleVisibilidadeBotao" class="botao-accordion p-2"
                  :id="`btn-dados-${removerEspacoesEmBranco(label)}`">
          <div class="d-flex justify-content-between align-items-center pl-3 py-2">
            <span>{{label}}</span>
            <font-awesome-icon v-if="visivel" icon="fas fa-chevron-down" class="when-open float-right seta-accordion pt-1"
                               alt="Seta fechar collapse" title="Fechar"  />

            <font-awesome-icon v-if="!visivel" icon="fas fa-chevron-right" class="when-closed float-right seta-accordion pt-1"
                               alt="Seta abrir collapse" title="Abrir"  />

                               <div v-if="isRascunho">
                                <BButton variant="link" class="rounded-pill p-0"@click="removerProposicao(props.indexSessao, indexSubsessao, indexProposicao)">
            <font-awesome-icon :icon="['fas', 'trash-can']" alt="Excluir roteiro" title="Excluir" style="color: #dc3505;" />
          </BButton>

            </div>
          </div>
        </BButton>
      </BCardHeader>
      <BCollapse @show="collapseAberto" @shown="enviarEventoShowFinalizado"
                  @hide="collapseFechado" :id="id" role="tabpanel"
                 v-model="visivel">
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
  border: none
}
</style>