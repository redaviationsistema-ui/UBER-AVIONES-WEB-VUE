<script setup>
/* eslint-disable vue/no-mutating-props */
import { roleLabels } from './registrationSteps'

defineProps({
  form: { type: Object, required: true },
})
</script>

<template>
  <div class="role-grid">
    <button
      v-for="(label, role) in roleLabels"
      :key="role"
      type="button"
      class="role-option"
      :class="{ selected: form.role === role }"
      @click="form.role = role"
    >
      <span>{{ label }}</span>
      <small>
        {{
          role === 'client'
            ? 'Solicite vuelos, acceda a sus servicios y gestione su experiencia.'
            : role === 'provider'
              ? 'Administre operación, disponibilidad y colaboración comercial.'
              : 'Acceso asignado para funciones y operación de tripulación.'
        }}
      </small>
    </button>
  </div>
</template>
