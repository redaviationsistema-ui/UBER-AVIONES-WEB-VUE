<script setup>
import { computed, ref, watch } from 'vue'
import { emptyLegOperationsApi, operationsError } from '../../operator/empty-legs/emptyLegOperationsApi'
import { flightDate } from '../../admin/empty-legs/adminEmptyLegDisplay'
import { rescheduleStatusLabels } from './bookingDisplay'

const props = defineProps({ booking: { type: Object, required: true }, admin: Boolean })
const leg = computed(() => props.booking.empty_leg || {})
const proposals = ref(null)
const loading = ref(false)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const departure = ref('')
const arrival = ref('')
const reason = ref('')
const eligible = computed(() => !props.admin && props.booking.status === 'confirmed')
let requestVersion = 0

async function load() {
  if (props.admin || !props.booking.id) return
  const version = ++requestVersion
  const bookingId = props.booking.id
  loading.value = true
  error.value = ''
  try {
    const result = await emptyLegOperationsApi.proposals(bookingId)
    if (version === requestVersion && bookingId === props.booking.id) proposals.value = result.proposals
  } catch (failure) { if (version === requestVersion) error.value = operationsError(failure) }
  finally { if (version === requestVersion) loading.value = false }
}
watch(() => [props.booking.id, props.admin], load, { immediate: true })

function utc(value) {
  const instant = new Date(value)
  if (!value || !Number.isFinite(instant.getTime())) return ''
  return instant.toISOString()
}
function fmt(value, timezone) { return flightDate(value, timezone) }

async function create() {
  if (busy.value || !eligible.value) return
  const departureAt = utc(departure.value)
  const arrivalAt = utc(arrival.value)
  const details = reason.value.trim()
  if (!departureAt || !arrivalAt || new Date(arrivalAt) <= new Date(departureAt) || details.length < 10 || details.length > 1000) {
    error.value = 'Captura horarios válidos y un motivo de 10 a 1,000 caracteres.'
    return
  }
  busy.value = true
  error.value = ''
  notice.value = ''
  const payload = { proposed_departure_at: departureAt, proposed_arrival_at: arrivalAt, reason: details }
  try {
    await emptyLegOperationsApi.createProposal(props.booking.id, payload)
    notice.value = 'Propuesta registrada. El itinerario actual no cambió; espera la decisión del cliente y una aplicación operativa autorizada.'
    departure.value = ''
    arrival.value = ''
    reason.value = ''
    await load()
  } catch (failure) {
    // The API has no idempotency key: re-read before allowing another create.
    try {
      const latest = await emptyLegOperationsApi.proposals(props.booking.id)
      proposals.value = latest.proposals
      const exists = latest.proposals?.data?.some((item) => item.status === 'proposed' && Date.parse(item.proposed_departure_at) === Date.parse(departureAt) && Date.parse(item.proposed_arrival_at) === Date.parse(arrivalAt) && item.reason === details)
      if (exists) notice.value = 'Esta propuesta ya está registrada. El itinerario actual no cambió.'
      else error.value = operationsError(failure)
    } catch { error.value = 'La respuesta fue incierta. Actualiza las propuestas antes de volver a intentarlo.' }
  } finally { busy.value = false }
}
</script>

<template>
  <section class="ael-panel reschedule-proposals" aria-label="Propuestas de reprogramación">
    <div class="rp-heading"><div><h2>Seguimiento de reprogramación</h2><p>Las propuestas no cambian automáticamente el horario de la reserva.</p></div><button class="ael-button" :disabled="loading" @click="load">Actualizar propuestas</button></div>
    <p v-if="loading" role="status">Consultando propuestas…</p>
    <p v-else-if="proposals && !proposals.data?.length" role="status">No hay propuestas de reprogramación.</p>
    <div v-if="proposals?.data?.length" class="ael-scroll" role="region" aria-label="Historial de cambios de horario" tabindex="0"><table><thead><tr><th>Horario original</th><th>Horario propuesto</th><th>Motivo</th><th>Estado</th><th>Fecha de decisión</th></tr></thead><tbody><tr v-for="item in proposals.data" :key="item.uuid"><td>{{ fmt(item.original_departure_at, leg.origin_airport?.timezone) }} – {{ fmt(item.original_arrival_at, leg.origin_airport?.timezone) }}</td><td>{{ fmt(item.proposed_departure_at, leg.origin_airport?.timezone) }} – {{ fmt(item.proposed_arrival_at, leg.destination_airport?.timezone) }}</td><td>{{ item.reason }}</td><td>{{ rescheduleStatusLabels[item.status] || 'Estado actualizado' }}</td><td>{{ fmt(item.decided_at, leg.origin_airport?.timezone) }}</td></tr></tbody></table></div>
    <form v-if="eligible" class="rp-form" @submit.prevent="create"><h3>Proponer horario alternativo</h3><p>Aceptar registra el consentimiento del cliente; no modifica el vuelo. El cambio requiere aprobación y aplicación operativa autorizada.</p><label>Salida propuesta<input v-model="departure" type="datetime-local" required></label><label>Llegada propuesta<input v-model="arrival" type="datetime-local" required></label><label>Motivo<textarea v-model="reason" minlength="10" maxlength="1000" rows="3" required></textarea></label><button class="ael-button" :disabled="busy">{{ busy ? 'Enviando…' : 'Enviar propuesta' }}</button></form>
    <p v-if="notice" role="status">{{ notice }}</p><p v-if="error" class="ael-error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped>
.rp-heading{display:flex;justify-content:space-between;align-items:center;gap:1rem}.rp-heading p,.rp-form p{color:#586477}.rp-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.75rem;margin-top:1.2rem;padding-top:1rem;border-top:1px solid #dbe1e8}.rp-form h3,.rp-form p{grid-column:1/-1;margin:.2rem 0}.rp-form label{display:grid;gap:.3rem}.rp-form input,.rp-form textarea{font:inherit;padding:.55rem;border:1px solid #bdc6d0;border-radius:.35rem}.rp-form textarea{resize:vertical}.rp-form button{justify-self:start}
</style>
