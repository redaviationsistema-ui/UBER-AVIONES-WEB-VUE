<script setup>
defineProps({
  eyebrow: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <header v-public-reveal class="public-section-title">
    <p v-if="eyebrow" class="public-eyebrow">{{ eyebrow }}</p>
    <h2 class="public-title">{{ title }}</h2>
    <p v-if="description" class="public-subtitle">{{ description }}</p>
  </header>
</template>

<style scoped>
.public-section-title {
  max-width: 760px;
}
</style>
