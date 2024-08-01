<script setup lang="ts">
import {ref} from "vue";

export interface CollapseWrapperProps {
      collapseId: string,
      visivel?: boolean,
      label: string
  }

  const props = withDefaults(defineProps<CollapseWrapperProps>(), {
    visivel: false
  });

  const visibilidade = ref(props.visivel);

  const emit = defineEmits(['hide','show', 'shown']);

  const removerEspacoesEmBranco = (valor : string) => {
    return valor.replace(/\s/g, "");
  }

  const collapseFechado = () => {
    emit('hide', props.collapseId)
  }

  const enviarEventoShowFinalizado = () => {
    emit('shown', props.collapseId);
  }

  const collapseAberto = () => {
    emit('show', props.collapseId);
  }


</script>

<template>
  <div class="accordion">
    <BCard no-body class="mb-2">
      <BCardHeader header-tag="header" class="p-0" role="tab">
        <BButton block variant="primary" v-b-toggle="collapseId" class="botao-accordion p-2"
                  :id="`btn-dados-${removerEspacoesEmBranco(label)}`">
          <div class="pl-3 py-2">
            <span>{{label}}</span>
            <font-awesome-icon icon="fas fa-chevron-down" class="when-open float-right seta-accordion pt-1"
                               alt="Seta fechar collapse" title="Fechar" style="color: #38945b;" />

            <font-awesome-icon icon="fas fa-chevron-right" class="when-closed float-right seta-accordion pt-1"
                               alt="Seta abrir collapse" title="Abrir" style="color: #38945b;" />

<!--            <em class="fas fa-chevron-down when-open float-right seta-accordion pt-1 seta-accordion"></em>-->
<!--            <em class="fas fa-chevron-right when-closed float-right seta-accordion pt-1 seta-accordion"></em>-->
          </div>
        </BButton>
      </BCardHeader>
      <BCollapse @show="collapseAberto" @shown="enviarEventoShowFinalizado"
                  @hide="collapseFechado" :id="collapseId" role="tabpanel"
                 v-model="visibilidade">
        <slot name="conteudo"></slot>
      </BCollapse>
    </BCard>
  </div>
</template>

<style scoped>

.botao-accordion {
  border: 2px solid var(--blue-warm-vivid-blue-warm-vivid-70, #1351B4);
  box-shadow: 0px 3px 6px 0px rgba(19, 81, 180, 0.16);
  color: #FFF;
  text-align: var(--spacing-horizontal-left);
  display: inline-block;
  background-color: #2969bd;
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