<script setup lang="ts">
import {ref} from "vue";
import Roteiro from "../../models/roteiro";
import MenuRoteiro from "@/components/MenuRoteiro.vue";
import AutocompleteAsync from "@/components/AutocompleteAsync.vue";

defineProps<{codRoteiroPresidente?: string}>();

const roteiroEmEdicao = ref<Roteiro>(new Roteiro());

const orgaoSelecionado = ref('');




</script>

<template>
  <div class="row">
    <div class="col-9">
      <h1>Novo Roteiro</h1>

      <AutocompleteAsync label="Sessão/Reunião"
                         id="plenario-reuniao"
                         api-url="http://localhost:8080/v1/roteiros/selectOptions/reunioes/180"
                         v-model="orgaoSelecionado"></AutocompleteAsync>

    </div>
    <div class="col-3">
      <MenuRoteiro></MenuRoteiro>
    </div>
  </div>
</template>

<style scoped>

</style>