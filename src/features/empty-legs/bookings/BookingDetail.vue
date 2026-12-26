<script setup>
import { computed, ref, watch } from 'vue'
import { emptyLegApi } from '../../operator/empty-legs/emptyLegApi'
import { amount, flightDate, providerLabel } from '../../admin/empty-legs/adminEmptyLegDisplay'
import BookingStatus from './BookingStatus.vue'
import BookingFinancialDetail from './BookingFinancialDetail.vue'
import BookingRescheduleProposals from './BookingRescheduleProposals.vue'
import { bookingFacts, itinerary, recordDate } from './bookingDisplay'

const props = defineProps({
  booking: { type: Object, required: true },
  now: { type: Number, required: true },
  admin: Boolean,
})
const contractStateLabels = {
  pending_deposit: 'Pendiente de anticipo',
  pending_settlement: 'Pendiente de anticipo',
  pending_requirements: 'Requisitos pendientes',
  template_pending: 'Plantilla pendiente',
  available_to_generate: 'Lista para generar',
  generating: 'Generando',
  document_available: 'Documento disponible',
  pending_signature: 'Pendiente de firma',
  signing: 'En firma',
  signed: 'Firmado',
  cancelled: 'Cancelado',
  generation_failed: 'Error de generación',
  not_started: 'Sin iniciar',
  pending: 'Pendiente',
  sent: 'Enviado',
  failed: 'Error',
}
const contractReasonLabels = {
  booking_not_confirmed: 'La reservación aún no está confirmada.',
  passengers_incomplete: 'Faltan datos de pasajeros.',
  deposit_not_confirmed: 'El anticipo todavía no está confirmado.',
  refund_or_financial_review: 'Hay un reembolso o una revisión financiera.',
  financial_review_open: 'Hay una revisión financiera pendiente.',
  approved_template_unavailable: 'No hay una plantilla contractual aprobada disponible; la documentación contractual todavía no está disponible.',
}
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
    <section v-if="!admin && booking.cancellation" class="ael-panel ael-contract-admin-status" aria-label="Estado de cancelación Empty Legs">
      <h2>Cancelación y devolución</h2>
      <dl class="ael-facts"><div><dt>Contrato</dt><dd>{{ booking.cancellation.contract_status || 'No disponible' }}</dd></div><div><dt>Estado de cancelación</dt><dd>{{ booking.cancellation.status }}</dd></div><div><dt>Devolución</dt><dd>{{ booking.cancellation.refund_status || 'No solicitada' }}</dd></div><div><dt>Ámbito</dt><dd>{{ booking.cancellation.financial_scope === 'test' ? 'TEST' : 'LIVE' }}</dd></div><div><dt>Asientos disponibles</dt><dd>{{ booking.cancellation.seat_availability?.remaining ?? 'No disponible' }}</dd></div></dl>
      <p v-if="booking.cancellation.approved_refund_minor != null">Importe aprobado por Laravel: {{ amount(booking.cancellation.approved_refund_minor, booking.cancellation.currency) }}.</p>
      <p v-if="booking.cancellation.refund_status !== 'succeeded'" role="status">El estado de devolución depende de la confirmación de Laravel y Stripe.</p>
    </section>
    <section v-if="admin || booking.contract_state || booking.contract_state_error" class="ael-panel ael-contract-admin-status">
      <h2>Documentación contractual</h2>
      <p v-if="booking.contract_state_error" class="ael-error" role="alert">{{ booking.contract_state_error }}</p>
      <template v-else-if="booking.contract_state">
        <dl class="ael-facts ael-contract-facts">
          <div><dt>Estado contractual</dt><dd>{{ contractStateLabels[booking.contract_state.status] || booking.contract_state.status || 'Sin estado' }}</dd></div>
          <div><dt>Elegibilidad</dt><dd>{{ booking.contract_state.eligible ? 'Elegible' : 'Aún no elegible' }}</dd></div>
          <div><dt>Documento</dt><dd>{{ booking.contract_state.document_available ? 'Disponible' : 'No disponible' }}</dd></div>
          <div><dt>Firma</dt><dd>{{ contractStateLabels[booking.contract_state.signature_status] || booking.contract_state.signature_status || 'Sin iniciar' }}</dd></div>
        </dl>
        <p v-if="booking.financial_status === 'paid' && booking.contract_state.reasons?.includes('approved_template_unavailable')" class="ael-contract-neutral" role="status">El viaje está liquidado. La documentación contractual todavía no está disponible.</p>
        <ul v-else-if="booking.contract_state.reasons?.length" class="ael-contract-reasons">
          <li v-for="reason in booking.contract_state.reasons" :key="reason">{{ contractReasonLabels[reason] || 'La reservación requiere revisión.' }}</li>
        </ul>
        <div class="ael-contract-detail-actions">
          <RouterLink
            v-if="admin && booking.contract_state.contract_id && booking.contract_state.actions?.view"
            class="ael-button"
            :to="{ path: '/admin/empty-legs/contratos', query: { contract_id: booking.contract_state.contract_id } }"
          >Ver contrato</RouterLink>
          <RouterLink v-else-if="admin" class="ael-button" to="/admin/empty-legs/contratos">Administrar plantillas</RouterLink>
        </div>
      </template>
      <p v-else class="ael-contract-neutral" role="status">No se recibió el estado contractual desde Laravel.</p>
    </section>
  </div>
</template>

<style scoped>
.ael-contract-admin-status { margin-top: 1rem; }
.ael-contract-neutral { padding: 0.65rem 0.75rem; border-left: 3px solid #c8943d; background: #f7f4ec; }
.ael-contract-detail-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.ael-contract-reasons { padding-left: 1.2rem; }
</style>
