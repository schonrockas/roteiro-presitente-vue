<!-- MessageToast.vue -->
<template>
  <div></div> <!-- Placeholder para os toasts -->
</template>

<script lang="ts">
import { defineComponent, h, ref, onMounted } from 'vue';
import { BToast, useToast } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'MessageToast',
  setup(_, { expose }) {
    const { show } = useToast();

    const showSuccess = (message: string) => {
      show?.({
        props: {
          variant: 'success',
          body: message,
        },
        component: h(BToast, null, { default: () => `Success: ${message}` }),
      });
    };

    const showError = (message: string) => {
      show?.({
        props: {
          variant: 'danger',
          body: message,
        },
        component: h(BToast, null, { default: () => `Error: ${message}` }),
      });
    };

    expose({ showSuccess, showError }); // Expondo os métodos para serem acessíveis externamente

    return {};
  },
});
</script>
