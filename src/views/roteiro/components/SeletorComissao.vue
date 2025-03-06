<script setup lang="ts">
import {computed} from 'vue';
import AutocompleteAsync from '@/components/AutocompleteAsync.vue';
import {IUsuario} from '@/models/usuario/negocio/Usuario';
import {Perfil} from '@/models/usuario/negocio/Usuario';

export interface SeletorComissaoProps {
  usuarioLogado: IUsuario;
}

const props = defineProps<SeletorComissaoProps>();

const emit = defineEmits(['update:comissaoSelecionada']);

const perfilAtivo = computed(() => props.usuarioLogado?.getPerfilAtivo());

const comissoesPermanentes = computed(
  () => props.usuarioLogado?.getComissoesPermanentes() || []
);

const codOrgao = defineModel<number | null>({required: true});

function onComissaoTemporariaSelecionada(comissao): void {
  if (comissao.value) {
    codOrgao.value = Number(comissao.value);
    emit('update:comissaoSelecionada', codOrgao);
  }
}
</script>
<template>
  <div
    v-if="
      usuarioLogado?.getPerfilAtivo() == Perfil.COMISSAO.id ||
      usuarioLogado?.getPerfilAtivo() == Perfil.COMISSAO_TEMPORARIA.id
    "
    class="card mt-4 p-2"
  >
    <h5 class="card-title">Comissão</h5>
    <div class="card-body">
      <BFormSelect
        v-if="perfilAtivo === Perfil.COMISSAO.id"
        v-model="codOrgao"
        :options="comissoesPermanentes"
      />
      <AutocompleteAsync
        v-if="perfilAtivo === Perfil.COMISSAO_TEMPORARIA.id"
        id="comissoes-temporarias"
        v-model="codOrgao"
        api-url="/v1/orgaos/comissoes-temporarias/selectOptions"
        @selecionado="onComissaoTemporariaSelecionada"
      />
    </div>
  </div>
</template>
