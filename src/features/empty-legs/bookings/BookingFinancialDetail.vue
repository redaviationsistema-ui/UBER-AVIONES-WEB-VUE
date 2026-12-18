<script setup>
import { computed } from 'vue'
import { amount } from '../../admin/empty-legs/adminEmptyLegDisplay'
import FinancialStatus from './FinancialStatus.vue'

const props = defineProps({ booking: { type: Object, required: true }, admin: Boolean, payments: { type: Array, default: () => [] }, refunds: { type: Array, default: () => [] }, historyError: { type: String, default: '' } })
const financial = computed(() => props.booking.financial || null)
const knownAmount = (value) => Number.isSafeInteger(value) && value >= 0
const display = (value) => {
  if (!knownAmount(value)) return 'No disponible'
  if (!['MXN', 'USD'].includes(props.booking.currency)) return 'Moneda no disponible'
  return amount(value, props.booking.currency)
}
const dueDate = (value) => {
  if (typeof value !== 'string' || !/(?:Z|[+-]\d\d:\d\d)$/.test(value)) return 'No disponible'
  const instant = Date.parse(value)
  return Number.isFinite(instant)
    ? `${new Date(instant).toLocaleString('es-MX', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' })} UTC`
    : 'No disponible'
}
</script>

<template>
  <section
    class="ael-panel booking-financial-detail"
    aria-label="Información financiera de la reservación"
  >
    <h2>Información financiera</h2>
    <p><FinancialStatus :status="financial?.status" /></p>
    <dl class="ael-facts">
      <div>
        <dt>Precio por lugar pactado</dt>
        <dd>{{ display(booking.unit_price_minor) }}</dd>
      </div>
      <div>
        <dt>Total contratado</dt>
        <dd>{{ display(booking.total_minor) }}</dd>
      </div>
      <div>
        <dt>Anticipo requerido</dt>
        <dd>
          {{ display(booking.deposit_minor)
          }}<template v-if="Number.isInteger(booking.deposit_percent)">
            ({{ booking.deposit_percent }}%)</template
          >
        </dd>
      </div>
      <div>
        <dt>Saldo contractual después del anticipo</dt>
        <dd>{{ display(booking.balance_minor) }}</dd>
      </div>
      <div>
        <dt>Cobrado al cliente</dt>
        <dd>{{ display(financial?.paid_minor) }}</dd>
      </div>
      <div>
        <dt>Devuelto</dt>
        <dd>{{ display(financial?.refunded_minor) }}</dd>
      </div>
      <div>
        <dt>Neto recibido</dt>
        <dd>{{ display(financial?.net_paid_minor) }}</dd>
      </div>
      <div>
        <dt>Saldo efectivo pendiente</dt>
        <dd>{{ display(financial?.outstanding_minor) }}</dd>
      </div>
      <div>
        <dt>Fecha límite del saldo</dt>
        <dd>
          {{ dueDate(financial?.balance_due_at) }}
        </dd>
      </div>
    </dl>
    <p v-if="financial?.status === 'review_required'" class="ael-error" role="status">
      Esta operación requiere revisión financiera. La interfaz solo muestra información; no modifica
      pagos ni reservaciones.
    </p>
    <p v-else-if="!financial" role="status">
      El servidor no incluyó el resumen financiero. No se interpretan los campos ausentes como
      importes en cero.
    </p>
    <p v-else class="financial-note">
      Los importes cobrados corresponden al cliente y no representan liquidaciones ni fondos
      disponibles para el proveedor.
    </p>
    <p v-if="admin || !financial || financial.status === 'review_required'" class="financial-limit">
      Los importes cobrados corresponden al cliente; no representan fondos disponibles para retiro.
    </p>
    <p v-if="admin" class="financial-limit">El recurso administrativo actual no expone intentos de pago ni reembolsos asociados a esta reservación.</p>
    <details v-else class="booking-payment-history">
      <summary>Historial de pagos y devoluciones</summary>
      <section class="history" aria-label="Historial de pagos">
      <h3>Pagos</h3><p v-if="historyError" role="alert">{{ historyError }}</p>
      <p v-else-if="!payments.length">No hay pagos registrados.</p>
      <ul v-else><li v-for="payment in payments" :key="payment.id"><strong>{{ payment.purpose }} · {{ payment.status }}</strong><span>{{ display(payment.amount_requested_minor) }} solicitado · {{ display(payment.amount_received_minor) }} recibido</span><small>{{ payment.paid_at || payment.created_at || 'Fecha no disponible' }}</small>
        <ul v-if="payment.refunds?.length"><li v-for="refund in payment.refunds" :key="refund.id">Devolución {{ refund.status }} · {{ display(refund.amount_minor) }} · {{ refund.reason || 'Motivo no disponible' }} · {{ refund.refunded_at || refund.requested_at || 'Fecha no disponible' }}</li></ul>
      </li></ul>
    </section>
    <section class="history" aria-label="Historial de devoluciones"><h3>Devoluciones</h3><p v-if="!refunds.length">No hay devoluciones registradas.</p><ul v-else><li v-for="refund in refunds" :key="refund.id">{{ refund.status }} · {{ display(refund.amount_minor) }} · {{ refund.reason || 'Motivo no disponible' }} · {{ refund.refunded_at || refund.requested_at || 'Fecha no disponible' }}</li></ul></section>
    </details>
  </section>
</template>

<style scoped>
.booking-financial-detail h2 {
  margin-top: 0;
}
.booking-financial-detail .ael-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 0.75rem 1.25rem;
}
.booking-financial-detail .ael-facts div {
  min-width: 0;
}
.financial-note,
.financial-limit {
  color: #586477;
  font-size: 0.9rem;
}
.history{border-top:1px solid #dbe1e8;margin-top:1rem;padding-top:.5rem}.history li{margin:.6rem 0}.history span,.history small{display:block;color:#586477}
</style>
