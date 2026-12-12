<script setup>
import { reactive, ref, watch } from 'vue'
import { bookingFilters, statuses, validateFilters } from './bookingDisplay'

const props = defineProps({ applied: { type: Object, required: true } })
const emit = defineEmits(['apply'])
const inputs = reactive({
  status: '',
  provider_id: '',
  publication_id: '',
  created_from: '',
  created_to: '',
})
const error = ref('')

watch(
  () => props.applied,
  (values) => {
    for (const key of Object.keys(inputs)) inputs[key] = values[key] || ''
    error.value = ''
  },
  { immediate: true },
)

function submit() {
  const values = bookingFilters(inputs)
  error.value = validateFilters(values)
  if (!error.value) emit('apply', values)
}

function reset() {
  for (const key of Object.keys(inputs)) inputs[key] = ''
  error.value = ''
  emit('apply', {})
}
</script>

<template>
  <form class="ael-panel ael-filter-bar" aria-label="Filtros globales" @submit.prevent="submit">
    <div class="ael-filters">
      <label
        >Estado
        <select v-model="inputs.status" name="status">
          <option value="">Todos</option>
          <option v-for="[value, label] in Object.entries(statuses)" :key="value" :value="value">
            {{ label }}
          </option>
        </select>
      </label>
      <label
        >ID de proveedor <input v-model="inputs.provider_id" name="provider_id" inputmode="numeric"
      /></label>
      <label
        >ID de publicación
        <input v-model="inputs.publication_id" name="publication_id" inputmode="numeric"
      /></label>
      <label
        >Registro desde (UTC) <input v-model="inputs.created_from" name="created_from" type="date"
      /></label>
      <label
        >Registro hasta (UTC, inclusive)
        <input v-model="inputs.created_to" name="created_to" type="date"
      /></label>
    </div>
    <p v-if="error" class="ael-error" role="alert">{{ error }}</p>
    <div class="ael-filter-footer">
      <button type="submit" class="ael-button">Aplicar filtros</button>
      <button type="button" class="ael-button" @click="reset">Limpiar filtros</button>
    </div>
  </form>
</template>
