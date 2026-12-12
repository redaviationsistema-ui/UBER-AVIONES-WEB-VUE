<script setup>
import { onBeforeUnmount, ref, useId } from 'vue'
import { searchCatalogAirports } from '../../../../lib/airportSearch'

const props = defineProps({
  modelValue: { type: Object, default: null },
  label: { type: String, default: 'Base operativa' },
  error: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue'])

const inputId = useId()
const query = ref('')
const items = ref([])
const open = ref(false)
const loading = ref(false)
const failed = ref(false)
const input = ref(null)
let timer
let searchSequence = 0

function airportLabel(airport) {
  const codes = [...new Set([airport.icao, airport.iata].filter(Boolean))].join(' / ')
  return [airport.name || airport.city, codes].filter(Boolean).join(' · ')
}

function closeResults() {
  clearTimeout(timer)
  searchSequence += 1
  open.value = false
  loading.value = false
  items.value = []
}

function search(value) {
  closeResults()
  const term = value.trim()
  if (!term) return

  const sequence = searchSequence
  open.value = true
  loading.value = true
  failed.value = false
  timer = setTimeout(async () => {
    try {
      const matches = await searchCatalogAirports(term)
      if (sequence === searchSequence) items.value = matches
    } catch {
      if (sequence === searchSequence) failed.value = true
    } finally {
      if (sequence === searchSequence) loading.value = false
    }
  }, 220)
}

function handleInput(event) {
  query.value = event.target.value
  emit('update:modelValue', null)
  search(query.value)
}

function selectAirport(airport) {
  query.value = ''
  closeResults()
  emit('update:modelValue', airport)
  input.value?.focus()
}

function handleFocusOut(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) closeResults()
}

onBeforeUnmount(closeResults)
</script>

<template>
  <div class="aircraft-base-field" @focusout="handleFocusOut" @keydown.esc.stop="closeResults">
    <label :for="inputId"><span>{{ props.label }}</span></label>
    <input
      :id="inputId"
      ref="input"
      :value="props.modelValue ? airportLabel(props.modelValue) : query"
      type="text"
      autocomplete="off"
      placeholder="Ciudad, país, aeropuerto, ICAO o IATA"
      :class="{ 'input-error': props.error }"
      :aria-invalid="Boolean(props.error)"
      :aria-describedby="props.error ? inputId + '-error' : undefined"
      @input="handleInput"
      @focus="!props.modelValue && search(query)"
    />
    <small v-if="props.error" :id="inputId + '-error'" class="field-error">{{ props.error }}</small>
    <div v-if="open" class="airport-results" role="group" aria-label="Aeropuertos disponibles">
      <p v-if="loading" role="status">Buscando aeropuertos…</p>
      <p v-else-if="failed" role="status">No se pudo consultar el catálogo. Intenta de nuevo.</p>
      <p v-else-if="!items.length" role="status">No se encontraron aeropuertos.</p>
      <button
        v-for="airport in items"
        :key="airport.id"
        type="button"
        @mousedown.prevent
        @click="selectAirport(airport)"
      >
        <strong>{{ airportLabel(airport) }}</strong>
        <small>{{ [airport.city, airport.country].filter(Boolean).join(', ') }}</small>
      </button>
    </div>
  </div>
</template>

<style scoped>
.aircraft-base-field {
  position: relative;
  display: grid;
  gap: 0.4rem;
}

.airport-results {
  position: absolute;
  inset: 100% 0 auto;
  z-index: 2;
  max-height: 14rem;
  overflow: auto;
  border: 1px solid #d9e0e8;
  border-radius: 0.65rem;
  background: #fff;
  color: #17253a;
  box-shadow: 0 6px 20px #17253a1a;
}

.airport-results p,
.airport-results button {
  margin: 0;
  padding: 0.7rem 0.85rem;
}

.airport-results button {
  display: grid;
  gap: 0.2rem;
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.airport-results button:hover,
.airport-results button:focus-visible {
  background: #eef3f8;
}
</style>
