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
const filters = ref({})
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const kind = computed(() => String(route.params.kind || (route.name === 'admin-empty-leg-charter-exceptions' ? 'charter' : 'summary')))
const resourceId = computed(() => String(route.params.resourceId || ''))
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
watch(() => [route.fullPath, props.admin], async (_, __, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  data.value = null
  error.value = ''
  loading.value = true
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
</script>

<template>
  <main class="elfw ael-panel" aria-label="Finanzas Empty Legs">
    <header><div><p class="eyebrow">EMPTY LEGS · {{ admin ? 'ADMINISTRACIÓN' : 'PROVEEDOR' }}</p><h1>{{ title }}</h1></div>
      <nav v-if="admin" aria-label="Secciones financieras"><RouterLink to="/admin/empty-legs/finanzas">Resumen</RouterLink><RouterLink to="/admin/empty-legs/finanzas/pagos">Pagos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/reembolsos">Reembolsos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/excepciones">Excepciones</RouterLink><RouterLink to="/admin/empty-legs/finanzas/charter">Charter</RouterLink></nav>
      <nav v-else><RouterLink to="/operador/empty-legs">Publicaciones</RouterLink><RouterLink to="/operador/empty-legs/finanzas">Resumen general</RouterLink></nav>
    </header>
    <p v-if="error" class="elfw-error" role="alert">{{ error }}</p>
    <p v-else-if="loading" role="status">Cargando información…</p>
    <template v-else>
      <template v-if="kind === 'summary'"><section v-for="(summary, currency) in currencies" :key="currency" class="currency-summary" :aria-label="`Resumen ${currency}`">
        <h2>{{ currency }}</h2><dl><div v-for="(label, key) in labels" :key="key"><dt>{{ label }}</dt><dd>{{ key.endsWith('_minor') ? display(summary[key], currency) : valueFor(summary, key) }}</dd></div></dl>
      </section></template>
      <p v-if="kind === 'summary'" class="elfw-note">Los cobros corresponden al cliente y no representan saldo liquidable ni fondos disponibles para retiro del proveedor.</p>
      <template v-if="admin && kind === 'summary'"><div class="elfw-links"><RouterLink to="/admin/empty-legs/finanzas/pagos">Revisar pagos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/reembolsos">Revisar reembolsos</RouterLink><RouterLink to="/admin/empty-legs/finanzas/excepciones">Revisar excepciones Empty Legs</RouterLink></div><p class="elfw-note">Las acciones financieras de escritura están ocultas: el backend no expone una capacidad de permiso verificable en la sesión.</p></template>
      <template v-if="kind !== 'summary'">
        <form v-if="admin && !resourceId && filterKeys.length" class="elfw-filters" @submit.prevent="applyFilters"><label v-for="key in filterKeys" :key="key">{{ key.replaceAll('_', ' ') }}<select v-if="key === 'currency'" v-model="filters[key]"><option value="">Todas</option><option value="MXN">MXN</option><option value="USD">USD</option></select><input v-else :type="key.endsWith('_from') || key.endsWith('_to') ? 'date' : 'text'" v-model="filters[key]" :inputmode="key.endsWith('_id') || key === 'per_page' ? 'numeric' : undefined"></label><button type="submit">Aplicar filtros</button><button type="button" @click="filters = {}; applyFilters()">Limpiar</button></form>
        <article v-if="resourceId" class="elfw-detail"><h2>Detalle</h2><dl><template v-for="key in fields(data?.payment || data?.refund || data?.exception || data)" :key="key"><dt>{{ key.replaceAll('_', ' ') }}</dt><dd>{{ ['amount_minor','amount_received_minor','amount_requested_minor'].includes(key) ? display((data?.payment || data?.refund || data?.exception || data)[key], (data?.payment || data?.refund || data?.exception || data).currency) : typeof (data?.payment || data?.refund || data?.exception || data)[key] === 'object' ? JSON.stringify((data?.payment || data?.refund || data?.exception || data)[key]) : String((data?.payment || data?.refund || data?.exception || data)[key]) }}</dd></template></dl><p class="elfw-note">Vista de consulta. No se ofrecen operaciones financieras porque el cliente de sesión no incluye una autorización verificable.</p></article>
        <template v-else><p v-if="!rows.length" role="status">No hay registros para estos filtros.</p><div v-else class="elfw-table-wrap"><table><thead><tr><th v-for="key in fields(rows[0])" :key="key">{{ key.replaceAll('_',' ') }}</th><th>Acceso</th></tr></thead><tbody><tr v-for="row in rows" :key="row.id"><td v-for="key in fields(row)" :key="key">{{ key.endsWith('_minor') ? valueFor(row,key) : row[key] }}</td><td><RouterLink v-if="detailPath(row)" :to="detailPath(row)">Detalle</RouterLink><span v-else>Consulta</span></td></tr></tbody></table></div><div class="elfw-pages"><button :disabled="page <= 1" @click="navigatePage(page - 1)">Anterior</button><span>Página {{ data?.current_page || data?.data?.current_page || page }} de {{ data?.last_page || data?.data?.last_page || page }}</span><button :disabled="page >= (data?.last_page || data?.data?.last_page || page)" @click="navigatePage(page + 1)">Siguiente</button></div></template>
      </template>
    </template>
  </main>
</template>

<style scoped>
.elfw{max-width:1180px;margin:1rem auto;padding:1.5rem;color:#10243c}.elfw header{display:flex;gap:1.5rem;justify-content:space-between;align-items:start;flex-wrap:wrap}.elfw h1{margin:.2rem 0 1rem}.eyebrow{color:#947438;font-size:.75rem;letter-spacing:.12em}.elfw nav,.elfw-links{display:flex;gap:.65rem;flex-wrap:wrap}.elfw nav a,.elfw-links a{padding:.5rem .7rem;border:1px solid #c4a15d;border-radius:.4rem;color:#10243c}.currency-summary{border-top:1px solid #dbe1e8;padding:1rem 0}.currency-summary h2{color:#947438}.currency-summary dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:.7rem}.currency-summary dl div,.elfw-detail dl{padding:.8rem;background:#f6f8fa;border-radius:.4rem}.currency-summary dt,.elfw-detail dt{font-size:.82rem;color:#586477}.currency-summary dd{font-size:1.1rem;font-weight:650;margin:.3rem 0 0}.elfw-note{color:#586477;font-size:.92rem}.elfw-error{color:#8a2430}.elfw-filters{display:flex;gap:.7rem;flex-wrap:wrap;align-items:end;margin:1rem 0}.elfw-filters label{display:grid;gap:.25rem;text-transform:capitalize;font-size:.8rem}.elfw-filters input,.elfw-filters select{padding:.45rem;border:1px solid #bdc6d0;border-radius:.3rem}.elfw-table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:.88rem}th,td{text-align:left;padding:.65rem;border-bottom:1px solid #e1e6eb;white-space:nowrap}.elfw-pages{display:flex;justify-content:center;gap:1rem;align-items:center;margin:1rem}.elfw-detail dl{display:grid;grid-template-columns:minmax(150px,1fr) 3fr;gap:.6rem}.elfw-detail dd{margin:0;overflow-wrap:anywhere}@media(max-width:600px){.elfw{padding:.8rem}.elfw-detail dl{grid-template-columns:1fr}}
</style>
