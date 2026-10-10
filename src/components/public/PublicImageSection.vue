<script setup>
defineProps({
  image: {
    type: String,
    required: true,
  },
  imageAlt: {
    type: String,
    default: '',
  },
  reverse: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <section class="public-image-section" :class="{ 'public-image-section--reverse': reverse }">
    <div v-public-reveal.scale class="public-image-section__media">
      <img :src="image" :alt="imageAlt" />
    </div>
    <div v-public-reveal class="public-image-section__copy">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.public-image-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
  gap: clamp(1.5rem, 4vw, 3.5rem);
  align-items: center;
}

.public-image-section--reverse .public-image-section__media {
  order: 2;
}

.public-image-section__media {
  overflow: hidden;
  min-height: 28rem;
  border-radius: var(--public-radius);
  box-shadow: var(--public-shadow);
}

.public-image-section__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 650ms ease;
}

.public-image-section__media:hover img {
  transform: scale(1.025);
}

.public-image-section__copy {
  min-width: 0;
}

@media (max-width: 860px) {
  .public-image-section {
    grid-template-columns: 1fr;
  }

  .public-image-section--reverse .public-image-section__media {
    order: 0;
  }

  .public-image-section__media {
    min-height: clamp(18rem, 65vw, 26rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .public-image-section__media img {
    transition: none;
  }

  .public-image-section__media:hover img {
    transform: none;
  }
}
</style>
