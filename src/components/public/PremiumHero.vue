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
  image: {
    type: String,
    default: '',
  },
  imageAlt: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <section class="premium-hero">
    <div v-if="image" class="premium-hero__media">
      <img :src="image" :alt="imageAlt" />
    </div>
    <div class="premium-hero__scrim"></div>
    <div class="public-container premium-hero__content">
      <p v-if="eyebrow" class="public-eyebrow premium-hero__step premium-hero__step--1">{{ eyebrow }}</p>
      <h1 class="public-title premium-hero__step premium-hero__step--2">{{ title }}</h1>
      <p v-if="description" class="public-subtitle premium-hero__step premium-hero__step--3">{{ description }}</p>
      <div v-if="$slots.actions" class="premium-hero__actions premium-hero__step premium-hero__step--4">
        <slot name="actions" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.premium-hero {
  position: relative;
  display: grid;
  min-height: clamp(34rem, 78vh, 48rem);
  align-items: end;
  overflow: hidden;
  padding-block: clamp(7rem, 12vw, 10rem) clamp(4rem, 7vw, 6rem);
  background:
    radial-gradient(circle at top right, rgba(242, 216, 141, 0.14), transparent 24rem),
    linear-gradient(135deg, var(--public-navy), var(--public-blue));
}

.premium-hero__media,
.premium-hero__media img,
.premium-hero__scrim {
  position: absolute;
  inset: 0;
}

.premium-hero__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.02);
  animation: publicHeroImageReveal 900ms ease forwards;
}

.premium-hero__scrim {
  background:
    linear-gradient(90deg, rgba(5, 7, 11, 0.92), rgba(5, 7, 11, 0.58), rgba(5, 7, 11, 0.26)),
    linear-gradient(180deg, rgba(5, 7, 11, 0.36), rgba(5, 7, 11, 0.82));
}

.premium-hero__content {
  position: relative;
  z-index: 1;
}

.premium-hero__content .public-title {
  max-width: 11ch;
}

.premium-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 1.7rem;
}

.premium-hero__step {
  opacity: 0;
  transform: translateY(24px);
  animation: publicHeroStepReveal 680ms ease forwards;
}

.premium-hero__step--1 {
  animation-delay: 70ms;
}

.premium-hero__step--2 {
  animation-delay: 170ms;
}

.premium-hero__step--3 {
  animation-delay: 270ms;
}

.premium-hero__step--4 {
  animation-delay: 370ms;
}

@keyframes publicHeroStepReveal {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes publicHeroImageReveal {
  to {
    transform: scale(1);
  }
}

@media (max-width: 720px) {
  .premium-hero {
    min-height: auto;
    padding-block: clamp(5.75rem, 24vw, 7rem) clamp(3rem, 14vw, 4rem);
  }

  .premium-hero__content .public-title {
    max-width: 12ch;
  }

  .premium-hero__actions {
    align-items: stretch;
    flex-direction: column;
  }
}

@media (prefers-reduced-motion: reduce) {
  .premium-hero__media img,
  .premium-hero__step {
    animation: none;
    opacity: 1;
    transform: none;
  }
}
</style>
