<script setup lang="ts">
import {ref} from "vue";
import Roteiro from "../../models/roteiro";

defineProps<{codRoteiroPresidente?: string}>();

  const roteiroEmEdicao = ref<Roteiro>({});


</script>

<template>
  <div class="row">
    <div class="col-9">

    </div>
    <div class="col-3">
      <MenuRoteiro></MenuRoteiro>
    </div>
  </div>
</template>

<style scoped>

</style>