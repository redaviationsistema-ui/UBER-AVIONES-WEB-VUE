<template>
  <div class="public-layout">
    <slot />
  </div>
</template>

<style scoped>
.public-layout {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(242, 216, 141, 0.1), transparent 24rem),
    linear-gradient(180deg, var(--public-navy), var(--public-navy-deep));
  color: var(--public-cream);
}
</style>
