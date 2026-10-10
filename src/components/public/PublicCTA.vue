<template>
  <section v-public-reveal.scale class="public-cta public-card">
    <div>
      <slot name="copy" />
    </div>
    <div v-if="$slots.actions" class="public-cta__actions">
      <slot name="actions" />
    </div>
  </section>
</template>

<style scoped>
.public-cta {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 1.5rem;
  align-items: center;
  padding: clamp(1.5rem, 3vw, 2.5rem);
}

.public-cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  justify-content: flex-end;
}

@media (max-width: 760px) {
  .public-cta {
    grid-template-columns: 1fr;
  }

  .public-cta__actions {
    justify-content: stretch;
  }
}
</style>
