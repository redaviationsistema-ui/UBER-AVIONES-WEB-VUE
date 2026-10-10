<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  to: {
    type: [String, Object],
    default: '',
  },
  href: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'premium', 'tertiary'].includes(value),
  },
  type: {
    type: String,
    default: 'button',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const componentTag = computed(() => {
  if (props.to) return RouterLink
  if (props.href) return 'a'
  return 'button'
})

const buttonClass = computed(() => [
  'premium-button',
  `premium-button--${props.variant}`,
  { 'premium-button--loading': props.loading },
])
</script>

<template>
  <component
    :is="componentTag"
    :class="buttonClass"
    :to="to || undefined"
    :href="href || undefined"
    :type="!to && !href ? type : undefined"
    :disabled="!to && !href ? disabled || loading : undefined"
    :aria-disabled="to || href ? disabled || loading : undefined"
  >
    <span v-if="loading" class="premium-button__spinner" aria-hidden="true"></span>
    <slot />
    <span v-if="variant === 'tertiary'" aria-hidden="true">-></span>
  </component>
</template>
