<script setup>
defineProps({
  compact: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <section v-public-reveal class="public-section" :class="{ 'public-section--compact': compact }">
    <slot />
  </section>
</template>
