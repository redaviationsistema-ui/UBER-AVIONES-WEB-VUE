<script setup>
/* eslint-disable vue/no-mutating-props */
import { roleLabels } from './registrationSteps'

defineProps({
  form: { type: Object, required: true },
})

const roleDetails = {
  client: {
    description: 'Reserve vuelos y gestione sus servicios',
    icon:
      'M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.3 0-6 1.7-6 4v1h12v-1c0-2.3-2.7-4-6-4Z',
  },
  provider: {
    description: 'Administre aeronaves y operaciones',
    icon:
      'm21.8 11.4-8-3.4-3.4-6.2c-.3-.5-.9-.8-1.5-.6l-1 .3 2.2 7-4.6-1.9-2.2-2.6-.9.3 1.2 3.4-1.2 3.4.9.3 2.2-2.6 4.6-1.9-2.2 7 1 .3c.6.2 1.2-.1 1.5-.6l3.4-6.2 8-3.4c.7-.3 1.2-.9 1.2-1.7s-.5-1.4-1.2-1.7Z',
  },
  sobrecargo: {
    description: 'Acceda a funciones de tripulación',
    icon:
      'M12 2.5 4.5 5.3v5.5c0 4.7 3.1 8.9 7.5 10.7 4.4-1.8 7.5-6 7.5-10.7V5.3L12 2.5Zm0 4.3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm4.4 10H7.6c.5-2.1 2.2-3.4 4.4-3.4s3.9 1.3 4.4 3.4Z',
  },
}
</script>

<template>
  <div class="role-grid">
    <button
      v-for="(label, role) in roleLabels"
      :key="role"
      type="button"
      class="role-option"
      :class="{ selected: form.role === role }"
      :aria-pressed="form.role === role ? 'true' : 'false'"
      @click="form.role = role"
    >
      <span class="role-option-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path fill="currentColor" :d="roleDetails[role].icon" />
        </svg>
      </span>
      <span class="role-option-copy">
        <span class="role-option-title">{{ label }}</span>
        <small>{{ roleDetails[role].description }}</small>
      </span>
      <span class="role-option-check" aria-hidden="true">
        <svg v-if="form.role === role" viewBox="0 0 24 24">
          <path fill="currentColor" d="m9.55 16.6-4.2-4.2 1.4-1.4 2.8 2.8 7.7-7.7 1.4 1.4-9.1 9.1Z" />
        </svg>
      </span>
    </button>
  </div>
</template>
