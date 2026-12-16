<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminEmptyLegApi } from '../../admin/empty-legs/adminEmptyLegApi'
import { emptyLegApi } from '../../operator/empty-legs/emptyLegApi'
import { amount } from '../../admin/empty-legs/adminEmptyLegDisplay'

const props = defineProps({ admin: Boolean })
const route = useRoute()
const router = useRouter()
const data = ref(null)
const loading = ref(false)
const error = ref('')
const capabilities = ref(null)
const capabilityError = ref('')
const capabilityLoading = ref(false)
const actionBusy = ref(false)
const actionNotice = ref('')
const refundAmountMinor = ref('')
const refundReason = ref('')
const refundConfirmed = ref(false)
const resolutionNote = ref('')
const can = (key) => props.admin && capabilities.value?.capabilities?.[key] === true
let refundIdempotencyKey = ''
let refundPendingPayload = null
const filters = ref({})
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const kind = computed(() => String(route.params.kind || (route.name === 'admin-empty-leg-charter-exceptions' ? 'charter' : 'summary')))
const resourceId = computed(() => String(route.params.resourceId || ''))
const detailRecord = computed(() => data.value?.payment || data.value?.refund || data.value?.exception || data.value)
const legId = computed(() => String(route.params.id || ''))
const title = computed(() => ({ summary: 'Resumen financiero', pagos: 'Pagos Empty Legs', reembolsos: 'Reembolsos Empty Legs', excepciones: 'Excepciones financieras', charter: 'Excepciones de pagos Charter' })[kind.value] || 'Finanzas Empty Legs')
const filterKeys = computed(() => {
  const common = ['provider_id', 'publication_id', 'booking_id', 'operational_status', 'financial_status', 'currency', 'booking_from', 'booking_to', 'per_page']
  if (kind.value === 'pagos') return [...common, 'purpose', 'payment_status', 'payment_from', 'payment_to']
  if (kind.value === 'reembolsos') return [...common, 'refund_status', 'refund_from', 'refund_to']
  if (kind.value === 'excepciones') return [...common, 'exception_status', 'exception_type']
  return []
})
const currencies = computed(() => data.value?.currencies || data.value?.financial_summary?.currencies || {})
const rows = computed(() => {
  const value = data.value
  if (Array.isArray(value?.data)) return value.data
  if (Array.isArray(value?.payments?.data)) return value.payments.data
  if (Array.isArray(value?.refunds?.data)) return value.refunds.data
  if (Array.isArray(value?.exceptions?.data)) return value.exceptions.data
  if (Array.isArray(value?.charter_payment_exceptions?.data)) return value.charter_payment_exceptions.data
  if (Array.isArray(value?.data?.data)) return value.data.data
  return []
})
const labels = {
  booking_count: 'Reservaciones', contracted_minor: 'Importe pactado', received_minor: 'Cobrado', refunded_minor: 'Devuelto',
  net_received_minor: 'Neto recibido', outstanding_minor: 'Pendiente efectivo', pending_refund_obligations_minor: 'Obligaciones de devolución',
  open_exceptions: 'Excepciones abiertas', processing_payments: 'Pagos en proceso', settled_bookings: 'Reservaciones liquidadas',
}
function display(value, currency) {
  if (!Number.isSafeInteger(value) || value < 0) return 'No disponible'
  return amount(value, currency)
}
function valueFor(row, key) {
  if (key.endsWith('_minor')) return display(row[key], row.currency)
  return Number.isFinite(Number(row[key])) ? row[key] : 'No disponible'
}
function detailPath(row) {
  const id = encodeURIComponent(row.id)
  const base = '/admin/empty-legs/finanzas'
  if (kind.value === 'pagos') return `${base}/pagos/${id}`
  if (kind.value === 'reembolsos') return `${base}/reembolsos/${id}`
  if (kind.value === 'excepciones') return `${base}/excepciones/${id}`
  return null
}
function fields(row) {
  return ['id', 'booking_id', 'payment_id', 'purpose', 'status', 'currency', 'amount_requested_minor', 'amount_received_minor', 'amount_received_currency', 'amount_minor', 'reason', 'reason_details', 'failure_code', 'code', 'type', 'details', 'resolution_note', 'requested_at', 'paid_at', 'refunded_at', 'resolved_at', 'created_at']
    .filter((key) => row?.[key] !== undefined && row?.[key] !== null)
}
function navigatePage(next) { router.replace({ query: { ...route.query, page: next > 1 ? next : undefined } }) }
function applyFilters() {
  const query = Object.fromEntries(filterKeys.value
    .map((key) => [key, String(filters.value[key] || '').trim()])
    .filter(([, value]) => value))
  router.replace({ query })
}
watch(() => [kind.value, route.query], () => {
  filters.value = Object.fromEntries(filterKeys.value.map((key) => [key, String(route.query[key] || '')]))
}, { immediate: true })
watch(() => props.admin, async (admin, _, onCleanup) => {
  capabilities.value = null
  capabilityError.value = ''
  if (!admin) return
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  capabilityLoading.value = true
  try {
    capabilities.value = await adminEmptyLegApi.financialCapabilities(controller.signal)
  } catch (failure) {
    if (!controller.signal.aborted) capabilityError.value = failure?.status === 401 ? 'Tu sesión terminó.' : 'No se pudo verificar el permiso financiero efectivo; las escrituras permanecen bloqueadas.'
  } finally { if (!controller.signal.aborted) capabilityLoading.value = false }
}, { immediate: true })
watch(() => [route.fullPath, props.admin, capabilities.value, capabilityLoading.value, capabilityError.value], async (_, __, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  data.value = null
  error.value = ''
  loading.value = true
  if (props.admin && capabilities.value?.capabilities?.can_view_financials !== true) {
    loading.value = false
    error.value = capabilityError.value || (capabilityLoading.value ? 'Verificando capabilities de finanzas…' : 'Laravel no autorizó la consulta financiera.')
    return
  }
  const signal = controller.signal
  const q = Object.fromEntries([
    ['page', page.value],
    ...filterKeys.value.map((key) => [key, String(route.query[key] || '')]).filter(([, value]) => value),
  ])
  try {
    if (!props.admin) data.value = await emptyLegApi.financialSummary(legId.value || undefined, signal)
    else if (kind.value === 'summary') data.value = await adminEmptyLegApi.financialSummary(signal)
    else if (resourceId.value && kind.value === 'pagos') data.value = await adminEmptyLegApi.financialPayment(resourceId.value, signal)
    else if (resourceId.value && kind.value === 'reembolsos') data.value = await adminEmptyLegApi.financialRefund(resourceId.value, signal)
    else if (resourceId.value && kind.value === 'excepciones') data.value = await adminEmptyLegApi.financialException(resourceId.value, signal)
    else if (kind.value === 'pagos') data.value = await adminEmptyLegApi.financialPayments(q, signal)
    else if (kind.value === 'reembolsos') data.value = await adminEmptyLegApi.financialRefunds(q, signal)
    else if (kind.value === 'excepciones') data.value = await adminEmptyLegApi.financialExceptions(q, signal)
    else data.value = await adminEmptyLegApi.charterPaymentExceptions(q, signal)
  } catch (failure) {
    if (!signal.aborted) error.value = failure?.status === 403 ? 'Tu cuenta no tiene acceso a esta consulta.' : failure?.status === 404 ? 'El recurso no existe o está fuera de tu alcance.' : 'No se pudo cargar la información financiera.'
  } finally { if (!signal.aborted) loading.value = false }
}, { immediate: true })

function makeRefundKey() {
  if (!refundIdempotencyKey) {
    const uuid = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`
    refundIdempotencyKey = `empty-leg-refund-${uuid}`
  }
  return refundIdempotencyKey
}
async function reloadPaymentAfterUncertain() {
  try { data.value = await adminEmptyLegApi.financialPayment(resourceId.value); return data.value?.payment || null } catch { /* Keep current data and require an explicit refresh. */ return null }
}
async function requestRefund() {
  if (actionBusy.value || !can('can_request_refunds')) return
  const amountMinor = Number(refundAmountMinor.value)
  const reason = refundReason.value.trim()
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 1 || reason.length < 5 || reason.length > 1000) {
    actionNotice.value = 'Captura un importe entero en unidades menores y un motivo de 5 a 1,000 caracteres.'
    return
  }
  if (!refundConfirmed.value) { actionNotice.value = 'Confirma explícitamente el importe y el motivo antes de continuar.'; return }
  if (refundPendingPayload && (refundPendingPayload.amount_minor !== amountMinor || refundPendingPayload.reason !== reason)) {
    actionNotice.value = 'Existe una solicitud de respuesta incierta. Conserva el mismo importe y motivo para reutilizar la clave idempotente después de consultar Laravel.'
    return
  }
  refundPendingPayload ||= { amount_minor: amountMinor, reason }
  actionBusy.value = true; actionNotice.value = ''
  try {
    const result = await adminEmptyLegApi.requestRefund(resourceId.value, { amount_minor: amountMinor, reason }, makeRefundKey())
    refundIdempotencyKey = ''; refundPendingPayload = null
    refundAmountMinor.value = ''; refundReason.value = ''; refundConfirmed.value = false
    actionNotice.value = 'Laravel aceptó la obligación de reembolso y devolvió su estado autoritativo.'
    await router.push({ name: 'admin-empty-leg-finance-resource', params: { kind: 'reembolsos', resourceId: result.refund.id } })
  } catch (failure) {
    const payment = await reloadPaymentAfterUncertain()
    const existing = payment?.refunds?.find((refund) => Number(refund.amount_minor) === amountMinor && refund.reason_details === reason)
    if (existing) {
      refundIdempotencyKey = ''; refundPendingPayload = null
      actionNotice.value = 'La obligación ya aparece en el historial de Laravel; se abrió su detalle.'
      await router.push({ name: 'admin-empty-leg-finance-resource', params: { kind: 'reembolsos', resourceId: existing.id } })
    } else {
      actionNotice.value = failure?.status === 403
        ? 'Laravel negó la operación. La autorización de sesión ya no permite este reembolso.'
        : 'No se confirmó la respuesta. Se consultó de nuevo el pago; revisa su historial antes de actuar. Para reintentar debes confirmar y reutilizar el mismo importe, motivo y clave idempotente.'
    }
  } finally { actionBusy.value = false }
}
async function reconcilePayment() {
  if (actionBusy.value || !can('can_reconcile_payments')) return
  actionBusy.value = true; actionNotice.value = ''
  try { const result = await adminEmptyLegApi.reconcilePayment(resourceId.value); data.value = { payment: result.payment }; actionNotice.value = `Conciliación consultada por Laravel: ${result.outcome}.` }
  catch { await reloadPaymentAfterUncertain(); actionNotice.value = 'No se confirmó la conciliación. Se volvió a consultar el pago antes de permitir otro intento.' }
  finally { actionBusy.value = false }
}
async function reconcileRefund() {
  if (actionBusy.value || !can('can_reconcile_refunds')) return
  actionBusy.value = true; actionNotice.value = ''
  try { const result = await adminEmptyLegApi.reconcileRefund(resourceId.value); data.value = { refund: result.refund }; actionNotice.value = `Conciliación consultada por Laravel: ${result.outcome}.` }
  catch { try { data.value = await adminEmptyLegApi.financialRefund(resourceId.value) } catch { /* La consulta también puede fallar; no repetir la escritura automáticamente. */ } actionNotice.value = 'No se confirmó la conciliación. El reembolso fue consultado nuevamente.' }
  finally { actionBusy.value = false }
}
async function resolveException() {
  if (actionBusy.value || !can('can_resolve_exceptions')) return
  const note = resolutionNote.value.trim()
  if (note.length < 10 || note.length > 2000) { actionNotice.value = 'La nota de resolución debe tener entre 10 y 2,000 caracteres.'; return }
  actionBusy.value = true; actionNotice.value = ''
  try { const result = await adminEmptyLegApi.resolveException(resourceId.value, note); data.value = { exception: result.exception }; actionNotice.value = 'Laravel registró la resolución auditada.'; resolutionNote.value = '' }
  catch { try { data.value = await adminEmptyLegApi.financialException(resourceId.value) } catch { /* La consulta también puede fallar; no repetir la escritura automáticamente. */ } actionNotice.value = 'No se confirmó la resolución. La excepción fue consultada nuevamente.' }
  finally { actionBusy.value = false }
}
</script>

<template>
  <main class="elfw ael-panel" aria-label="Finanzas Empty Legs">
    <header><div><p class="eyebrow">EMPTY LEGS · {{ admin ? 'ADMINISTRACIÓN' : 'PROVEEDOR' }}</p><h1>{{ title }}</h1></div>
      <nav v-if="admin" aria-label="Secciones financieras"><RouterLink to="/admin/empty-legs/finanzas">Resumen</RouterLink><RouterLink to="/admin/empty-legs/finanzas/pagos">Pagos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/reembolsos">Reembolsos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/excepciones">Excepciones</RouterLink><RouterLink v-if="can('can_view_charter_exceptions')" to="/admin/empty-legs/finanzas/charter">Charter</RouterLink></nav>
      <nav v-else><RouterLink to="/operador/empty-legs">Publicaciones</RouterLink><RouterLink to="/operador/empty-legs/finanzas">Resumen general</RouterLink></nav>
    </header>
    <section v-if="admin" class="elfw-capabilities" aria-label="Autorización financiera">
      <p v-if="capabilityLoading" role="status">Verificando autorización financiera con Laravel…</p>
      <p v-else-if="capabilityError" class="elfw-error" role="alert">{{ capabilityError }} Las escrituras siguen bloqueadas.</p>
      <template v-else-if="capabilities?.capabilities">
        <strong>Autorización confirmada por Laravel</strong>
        <span>Consulta: {{ can('can_view_financials') ? 'permitida' : 'bloqueada' }}</span>
        <span>Reembolsos: {{ can('can_request_refunds') ? 'autorizados' : 'bloqueados' }}</span>
        <span>Conciliación de pagos: {{ can('can_reconcile_payments') ? 'autorizada' : 'bloqueada' }}</span>
        <span>Conciliación de reembolsos: {{ can('can_reconcile_refunds') ? 'autorizada' : 'bloqueada' }}</span>
        <span>Resolución Empty Legs: {{ can('can_resolve_exceptions') ? 'autorizada' : 'bloqueada' }}</span>
        <span>Conciliación Charter: bloqueada (Laravel no publica capability específica)</span>
      </template>
    </section>
    <p v-if="error" class="elfw-error" role="alert">{{ error }}</p>
    <p v-else-if="loading" role="status">Cargando información…</p>
    <template v-else>
      <template v-if="kind === 'summary'"><section v-for="(summary, currency) in currencies" :key="currency" class="currency-summary" :aria-label="`Resumen ${currency}`">
        <h2>{{ currency }}</h2><dl><div v-for="(label, key) in labels" :key="key"><dt>{{ label }}</dt><dd>{{ key.endsWith('_minor') ? display(summary[key], currency) : valueFor(summary, key) }}</dd></div></dl>
      </section></template>
      <p v-if="kind === 'summary'" class="elfw-note">Los cobros corresponden al cliente y no representan saldo liquidable ni fondos disponibles para retiro del proveedor.</p>
      <template v-if="admin && kind === 'summary'"><div class="elfw-links"><RouterLink to="/admin/empty-legs/finanzas/pagos">Revisar pagos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/reembolsos">Revisar reembolsos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/excepciones">Revisar excepciones Empty Legs</RouterLink><RouterLink v-if="can('can_view_charter_exceptions')" to="/admin/empty-legs/finanzas/charter">Consultar excepciones Charter</RouterLink></div><p class="elfw-note">Cada acción de escritura depende de su capability devuelta por Laravel y de la autorización definitiva del backend.</p></template>
      <template v-if="kind !== 'summary'">
        <form v-if="admin && !resourceId && filterKeys.length" class="elfw-filters" @submit.prevent="applyFilters"><label v-for="key in filterKeys" :key="key">{{ key.replaceAll('_', ' ') }}<select v-if="key === 'currency'" v-model="filters[key]"><option value="">Todas</option><option value="MXN">MXN</option><option value="USD">USD</option></select><input v-else :type="key.endsWith('_from') || key.endsWith('_to') ? 'date' : 'text'" v-model="filters[key]" :inputmode="key.endsWith('_id') || key === 'per_page' ? 'numeric' : undefined"></label><button type="submit">Aplicar filtros</button><button type="button" @click="filters = {}; applyFilters()">Limpiar</button></form>
        <article v-if="resourceId" class="elfw-detail"><h2>Detalle</h2><dl><template v-for="key in fields(detailRecord)" :key="key"><dt>{{ key.replaceAll('_', ' ') }}</dt><dd>{{ ['amount_minor','amount_received_minor','amount_requested_minor'].includes(key) ? display(detailRecord[key], detailRecord.currency) : typeof detailRecord[key] === 'object' ? JSON.stringify(detailRecord[key]) : String(detailRecord[key]) }}</dd></template></dl><p v-if="admin && !can('can_request_refunds') && !can('can_reconcile_payments') && !can('can_reconcile_refunds') && !can('can_resolve_exceptions')" class="elfw-note">Vista de consulta autorizada. Laravel mantiene bloqueadas todas las escrituras financieras para esta sesión.</p></article>
        <section v-if="admin && resourceId && kind === 'pagos' && can('can_request_refunds')" class="elfw-action" aria-label="Solicitar reembolso autorizado">
          <h2>Solicitar reembolso autorizado por Laravel</h2><p>Importe en unidades monetarias menores ({{ (data?.payment || data)?.currency || 'moneda no disponible' }}). Laravel validará el importe recibido y obligaciones previas.</p>
          <form @submit.prevent="requestRefund"><label>Importe menor<input v-model="refundAmountMinor" type="number" min="1" step="1" required :disabled="actionBusy"></label><label>Motivo<textarea v-model="refundReason" minlength="5" maxlength="1000" required :disabled="actionBusy"></textarea></label><label class="elfw-confirm"><input v-model="refundConfirmed" type="checkbox" :disabled="actionBusy"> Confirmo el importe y el motivo de esta solicitud.</label><button type="submit" :disabled="actionBusy || !refundConfirmed">{{ actionBusy ? 'Consultando Laravel…' : 'Solicitar reembolso' }}</button></form>
        </section>
        <section v-if="admin && resourceId && kind === 'pagos' && can('can_reconcile_payments')" class="elfw-action"><h2>Conciliación de pago</h2><p>Consulta el PaymentIntent existente; esta acción no crea un cobro.</p><button :disabled="actionBusy" @click="reconcilePayment">{{ actionBusy ? 'Consultando…' : 'Consultar conciliación' }}</button></section>
        <section v-if="admin && resourceId && kind === 'reembolsos' && can('can_reconcile_refunds')" class="elfw-action"><h2>Conciliación de devolución</h2><p>Consulta la devolución existente; no crea una devolución nueva.</p><button :disabled="actionBusy" @click="reconcileRefund">{{ actionBusy ? 'Consultando…' : 'Consultar conciliación' }}</button></section>
        <section v-if="admin && resourceId && kind === 'excepciones' && can('can_resolve_exceptions') && (data?.exception || data)?.status === 'open'" class="elfw-action"><h2>Resolver excepción financiera</h2><form @submit.prevent="resolveException"><label>Nota auditada (10–2,000 caracteres)<textarea v-model="resolutionNote" minlength="10" maxlength="2000" required :disabled="actionBusy"></textarea></label><button type="submit" :disabled="actionBusy">{{ actionBusy ? 'Consultando Laravel…' : 'Resolver excepción' }}</button></form></section>
        <p v-if="admin && resourceId && actionNotice" class="elfw-note" role="status">{{ actionNotice }}</p>
        <template v-else><p v-if="!rows.length" role="status">No hay registros para estos filtros.</p><div v-else class="elfw-table-wrap"><table><thead><tr><th v-for="key in fields(rows[0])" :key="key">{{ key.replaceAll('_',' ') }}</th><th>Acceso</th></tr></thead><tbody><tr v-for="row in rows" :key="row.id"><td v-for="key in fields(row)" :key="key">{{ key.endsWith('_minor') ? valueFor(row,key) : row[key] }}</td><td><RouterLink v-if="detailPath(row)" :to="detailPath(row)">Detalle</RouterLink><span v-else>Consulta</span></td></tr></tbody></table></div><div class="elfw-pages"><button :disabled="page <= 1" @click="navigatePage(page - 1)">Anterior</button><span>Página {{ data?.current_page || data?.data?.current_page || page }} de {{ data?.last_page || data?.data?.last_page || page }}</span><button :disabled="page >= (data?.last_page || data?.data?.last_page || page)" @click="navigatePage(page + 1)">Siguiente</button></div></template>
      </template>
    </template>
  </main>
</template>

<style scoped>
.elfw{max-width:1180px;margin:1rem auto;padding:1.5rem;color:#10243c}.elfw header{display:flex;gap:1.5rem;justify-content:space-between;align-items:start;flex-wrap:wrap}.elfw h1{margin:.2rem 0 1rem}.eyebrow{color:#947438;font-size:.75rem;letter-spacing:.12em}.elfw nav,.elfw-links{display:flex;gap:.65rem;flex-wrap:wrap}.elfw nav a,.elfw-links a{padding:.5rem .7rem;border:1px solid #c4a15d;border-radius:.4rem;color:#10243c}.currency-summary{border-top:1px solid #dbe1e8;padding:1rem 0}.currency-summary h2{color:#947438}.currency-summary dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:.7rem}.currency-summary dl div,.elfw-detail dl{padding:.8rem;background:#f6f8fa;border-radius:.4rem}.currency-summary dt,.elfw-detail dt{font-size:.82rem;color:#586477}.currency-summary dd{font-size:1.1rem;font-weight:650;margin:.3rem 0 0}.elfw-note{color:#586477;font-size:.92rem}.elfw-error{color:#8a2430}.elfw-filters{display:flex;gap:.7rem;flex-wrap:wrap;align-items:end;margin:1rem 0}.elfw-filters label{display:grid;gap:.25rem;text-transform:capitalize;font-size:.8rem}.elfw-filters input,.elfw-filters select{padding:.45rem;border:1px solid #bdc6d0;border-radius:.3rem}.elfw-table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:.88rem}th,td{text-align:left;padding:.65rem;border-bottom:1px solid #e1e6eb;white-space:nowrap}.elfw-pages{display:flex;justify-content:center;gap:1rem;align-items:center;margin:1rem}.elfw-detail dl{display:grid;grid-template-columns:minmax(150px,1fr) 3fr;gap:.6rem}.elfw-detail dd{margin:0;overflow-wrap:anywhere}.elfw-capabilities,.elfw-action{margin:1rem 0;padding:1rem;border:1px solid #dbe1e8;border-radius:.5rem;background:#fff}.elfw-capabilities{display:flex;gap:.7rem 1.2rem;flex-wrap:wrap}.elfw-capabilities p{width:100%;margin:0}.elfw-action form{display:flex;gap:.8rem;align-items:end;flex-wrap:wrap}.elfw-action label{display:grid;gap:.3rem}.elfw-action input,.elfw-action textarea{font:inherit;padding:.5rem;border:1px solid #bdc6d0;border-radius:.3rem}.elfw-action textarea{min-width:18rem;min-height:4rem}.elfw-action button{border:1px solid #c4a15d;border-radius:.35rem;padding:.5rem .8rem;background:white;color:#10243c}.elfw-action button:disabled{opacity:.6}@media(max-width:600px){.elfw{padding:.8rem}.elfw-detail dl{grid-template-columns:1fr}.elfw-action form{display:grid}.elfw-action textarea{min-width:0}}
</style>
