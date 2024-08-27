<template>
    <transition-group :name="name" :tag="tag">
        <div v-show="visibility" :key="key" :id="id">
            <slot></slot>
        </div>
    </transition-group>
</template>

<script>
export default {
    props: {
        name: {
            type: String,
            default: 'fade'
        },
        tag: {
            type: String,
            default: 'div'
        },
        visibility: {
            type: Boolean,
            required: true
        },
        key: {
            type: String,
            required: true
        },
        id: {
            type: String,
            required: true
        }
    }
}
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