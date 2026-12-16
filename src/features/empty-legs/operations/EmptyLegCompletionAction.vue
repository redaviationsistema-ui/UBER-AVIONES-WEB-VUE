<script setup>
import { computed, ref, watch } from 'vue'
import { emptyLegOperationsApi, operationsError } from '../../operator/empty-legs/emptyLegOperationsApi'
import { adminEmptyLegOperationsApi, adminOperationsError } from '../../admin/empty-legs/adminEmptyLegOperationsApi'
import { flightDate } from '../../admin/empty-legs/adminEmptyLegDisplay'

const props = defineProps({ leg: { type: Object, required: true }, admin: Boolean })
const api = computed(() => props.admin ? adminEmptyLegOperationsApi : emptyLegOperationsApi)
const errorFor = computed(() => props.admin ? adminOperationsError : operationsError)
const departure = computed(() => Date.parse(props.leg.departure_at || ''))
const eligibleByDate = computed(() => Number.isFinite(departure.value) && departure.value <= Date.now())
const completed = ref(null)
const historyReady = ref(false)
const loading = ref(false)
const busy = ref(false)
const confirmed = ref(false)
const note = ref('')
const error = ref('')
const notice = ref('')
let requestVersion = 0

async function findCompletion() {
  const legId = Number(props.leg.id)
  if (!Number.isSafeInteger(legId) || legId < 1) return
  const version = ++requestVersion
  loading.value = true
  historyReady.value = false
  error.value = ''
  try {
    let page = 1
    let lastPage = 1
    let found = null
    do {
      const result = await api.value.completions(page)
      const paginator = result.completions
      if (!Array.isArray(paginator?.data) || !Number.isInteger(paginator.last_page)) throw new Error('Invalid completion paginator')
      found ||= paginator.data.find((item) => Number(item.empty_leg_id) === legId) || null
      lastPage = paginator.last_page
      page++
    } while (!found && page <= lastPage)
    if (version === requestVersion && legId === Number(props.leg.id)) { completed.value = found; historyReady.value = true }
  } catch (failure) {
    if (version === requestVersion) error.value = errorFor.value(failure)
  } finally { if (version === requestVersion) loading.value = false }
}
watch(() => [props.leg.id, props.admin], () => { error.value = ''; notice.value = ''; completed.value = null; findCompletion() }, { immediate: true })

async function submit() {
  const details = note.value.trim()
  if (busy.value || !historyReady.value || completed.value || !confirmed.value || !eligibleByDate.value) return
  if (details.length < 15 || details.length > 2000) { error.value = 'La nota debe tener entre 15 y 2,000 caracteres.'; return }
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    const result = await api.value.complete(props.leg.id, details)
    completed.value = result.completion
    notice.value = result.financial_obligations_changed === false
      ? 'Servicio finalizado y registrado. Las obligaciones financieras no cambiaron.'
      : 'Finalización registrada por Laravel.'
    confirmed.value = false
    note.value = ''
  } catch (failure) {
    // Completion is idempotent. Re-read before permitting any retry after an uncertain response.
    await findCompletion()
    if (completed.value) notice.value = 'Laravel ya había registrado la finalización de este Empty Leg.'
    else error.value = errorFor.value(failure)
  } finally { busy.value = false }
}

function fmt(value) { return flightDate(value, props.leg.origin_airport?.timezone) }
</script>

<template>
  <section class="ael-panel completion-action" aria-label="Finalización operativa">
    <h2>Finalización operativa</h2>
    <p v-if="loading" role="status">Verificando historial con Laravel…</p>
    <template v-else-if="completed">
      <p role="status"><strong>Servicio finalizado</strong> · {{ fmt(completed.completed_at) }}</p>
      <p>{{ completed.completion_note }}</p>
    </template>
    <template v-else>
      <p v-if="!eligibleByDate">Solo se habilita después de la hora de salida: {{ fmt(leg.departure_at) }}.</p>
      <form @submit.prevent="submit">
        <label class="completion-confirm"><input v-model="confirmed" type="checkbox" :disabled="!eligibleByDate || !historyReady"> Confirmo que el servicio fue realizado.</label>
        <label>Nota operativa (15–2,000 caracteres)<textarea v-model="note" minlength="15" maxlength="2000" rows="4" required :disabled="!eligibleByDate || !historyReady"></textarea></label>
        <button class="ael-button" type="submit" :disabled="busy || loading || !historyReady || !eligibleByDate || !confirmed">{{ busy ? 'Registrando…' : 'Registrar servicio realizado' }}</button>
      </form>
      <p>Esta acción requiere que Laravel confirme el estado operativo. No cancela reservas, no cambia vuelos y no modifica obligaciones financieras.</p>
    </template>
    <p v-if="notice" role="status">{{ notice }}</p><p v-if="error" class="ael-error" role="alert">{{ error }} <button type="button" @click="findCompletion">Consultar de nuevo</button></p>
  </section>
</template>

<style scoped>
.completion-action form{display:grid;gap:.75rem;max-width:48rem}.completion-action label{display:grid;gap:.35rem}.completion-action .completion-confirm{display:flex;align-items:center}.completion-action textarea{font:inherit;padding:.6rem;border:1px solid #bdc6d0;border-radius:.35rem;resize:vertical}.completion-action p{color:#586477}.completion-action .ael-error{color:#8a2430}
</style>
