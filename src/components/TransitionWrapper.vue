<template>
  <transition-group
    :name="name"
    :tag="tag"
  >
    <div
      v-show="visibility"
      :id="id"
      :key="chave"
    >
      <slot />
    </div>
  </transition-group>
</template>

<script>
export default {
  props: {
    name: {
      type: String,
      default: 'fade',
    },
    tag: {
      type: String,
      default: 'div',
    },
    visibility: {
      type: Boolean,
      required: true,
    },
    chave: {
      type: String,
      required: true,
    },
    id: {
      type: String,
      required: true,
    },
  },
};
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
