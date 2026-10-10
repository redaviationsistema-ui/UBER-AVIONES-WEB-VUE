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
  <article v-public-reveal.scale class="public-card public-service-card">
    <span v-if="eyebrow" class="public-service-card__eyebrow">{{ eyebrow }}</span>
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
    <slot />
  </article>
</template>

<style scoped>
.public-service-card {
  display: grid;
  gap: 0.85rem;
  align-content: start;
  padding: clamp(1.2rem, 2vw, 1.65rem);
}

.public-service-card__eyebrow {
  color: var(--public-gold);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.public-service-card h3 {
  margin: 0;
  color: var(--public-white);
  font-family: var(--public-font-heading);
  font-size: clamp(1.2rem, 2vw, 1.55rem);
  line-height: 1.1;
}

.public-service-card p {
  margin: 0;
  color: rgba(246, 241, 232, 0.72);
  line-height: 1.65;
}
</style>
