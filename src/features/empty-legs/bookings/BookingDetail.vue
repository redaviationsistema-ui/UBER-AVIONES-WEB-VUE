<script setup>
import { computed, ref, watch } from 'vue'
import { emptyLegApi } from '../../operator/empty-legs/emptyLegApi'
import { flightDate, providerLabel } from '../../admin/empty-legs/adminEmptyLegDisplay'
import BookingStatus from './BookingStatus.vue'
import BookingFinancialDetail from './BookingFinancialDetail.vue'
import BookingRescheduleProposals from './BookingRescheduleProposals.vue'
import { bookingFacts, itinerary, recordDate } from './bookingDisplay'

const props = defineProps({
  booking: { type: Object, required: true },
  now: { type: Number, required: true },
  admin: Boolean,
})
const leg = computed(() => props.booking.empty_leg || {})
const paymentHistory = ref([])
const refundHistory = ref([])
const historyError = ref('')
watch(() => [props.booking.id, props.admin], async (_, __, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  paymentHistory.value = []
  refundHistory.value = []
  historyError.value = ''
  if (props.admin || !props.booking.id) return
  try {
    const [payments, refunds] = await Promise.all([
      emptyLegApi.bookingPayments(props.booking.id, controller.signal),
      emptyLegApi.bookingRefunds(props.booking.id, controller.signal),
    ])
    if (!controller.signal.aborted) {
      paymentHistory.value = payments.payments?.data || payments.payments || []
      refundHistory.value = refunds.refunds?.data || refunds.refunds || []
    }
  } catch {
    if (!controller.signal.aborted) historyError.value = 'No se pudo consultar el historial financiero.'
  }
}, { immediate: true })
</script>

<template>
  <div class="ael-detail">
    <div class="ael-panel ael-route">
      <h2>{{ itinerary(leg) }}</h2>
      <BookingStatus :booking="booking" :now="now" />
    </div>
    <div class="ael-grid">
      <section class="ael-panel">
        <h2>Reservación</h2>
        <dl class="ael-facts">
          <div>
            <dt>Folio</dt>
            <dd>{{ booking.folio || '—' }}</dd>
          </div>
          <div>
            <dt>Lugares</dt>
            <dd>{{ booking.quantity ?? '—' }}</dd>
          </div>
          <div>
            <dt>Registro</dt>
            <dd>{{ recordDate(booking.held_at) }}</dd>
          </div>
          <div>
            <dt>Expiración</dt>
            <dd>{{ recordDate(booking.expires_at) }}</dd>
          </div>
          <div v-if="booking.cancelled_at">
            <dt>Cancelación</dt>
            <dd>{{ recordDate(booking.cancelled_at) }}</dd>
          </div>
        </dl>
      </section>
      <section class="ael-panel">
        <h2>Vuelo</h2>
        <dl class="ael-facts">
          <div v-if="admin">
            <dt>Proveedor</dt>
            <dd>{{ providerLabel(leg.provider_id) }}</dd>
          </div>
          <div>
            <dt>Publicación</dt>
            <dd>{{ booking.publication_id ?? '—' }}</dd>
          </div>
          <div>
            <dt>Empty Leg</dt>
            <dd>{{ leg.id ?? '—' }}</dd>
          </div>
          <div>
            <dt>Aeronave</dt>
            <dd>{{ leg.aircraft?.model || '—' }}</dd>
          </div>
          <div>
            <dt>Salida</dt>
            <dd>{{ flightDate(leg.departure_at, leg.origin_airport?.timezone) }}</dd>
          </div>
          <div>
            <dt>Llegada</dt>
            <dd>{{ flightDate(leg.arrival_at, leg.destination_airport?.timezone) }}</dd>
          </div>
        </dl>
      </section>
      <section class="ael-panel">
        <h2>Condiciones pactadas</h2>
        <dl class="ael-facts">
          <div v-for="[label, value] in bookingFacts(booking)" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
      </section>
    </div>
    <BookingRescheduleProposals v-if="!admin" :booking="booking" />
    <BookingFinancialDetail :booking="booking" :admin="admin" :payments="paymentHistory" :refunds="refundHistory" :history-error="historyError" />
  </div>
</template>
