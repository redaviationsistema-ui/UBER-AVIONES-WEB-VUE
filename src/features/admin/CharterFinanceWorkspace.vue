<script setup>
import { computed, onMounted, ref } from 'vue'
import { listCharterFinance, getCharterFinanceIndicators, listCharterFinanceTransactions, listCharterRefunds, getCharterFinanceReservation, requestCharterRefund, requestManualCharterRefund, downloadCharterRefundEvidence, downloadCharterContractPdf, getCharterFinanceCapabilities, resolveCharterFinanceException, listCharterFinanceAudit } from './charterFinanceApi'
import CharterManualPaymentDialog from './CharterManualPaymentDialog.vue'
import { downloadCharterManualPaymentEvidence } from './charterManualPaymentsApi'

const reservations = ref([])
const refunds = ref([])
const auditEntries = ref([])
const pagination = ref(null)
const transactionRows = ref([])
const transactionPagination = ref(null)
const indicators = ref({ currency_totals: {}, counts: {} })
const capabilities = ref({ can_confirm: false, can_view_evidence: false })
const loading = ref(false)
const error = ref('')
const search = ref('')
const currency = ref('')
const provider = ref('')
const reconciliationStatus = ref('')
const clientId = ref('')
const reservationId = ref('')
const reference = ref('')
const method = ref('')
const financialStatus = ref('')
const contractStatus = ref('')
const operationalStatus = ref('')
const dateFrom = ref('')
const dateTo = ref('')
const sortBy = ref('created_at')
const tab = ref('overview')
const detail = ref(null)
const manualReservation = ref(null)
const refundTarget = ref(null)
const refundAmount = ref('')
const refundReason = ref('')
const refundReference = ref('')
const refundEvidence = ref(null)
const page = ref(1)
const transactionPage = ref(1)
const selected = computed(() => reservations.value.find((r) => String(r.reservation?.id) === String(detail.value?.reservation?.id)))
const tabs = computed(() => [['overview', 'Resumen'], ['transactions', 'Transacciones'], ['contracts', 'Contratos'], ...(capabilities.value.can_view_refunds ? [['refunds', 'Reembolsos']] : []), ...(capabilities.value.can_view_reconciliation ? [['reconciliation', 'Conciliación']] : []), ...(capabilities.value.can_view_audit ? [['audit', 'Historial']] : [])])
const summary = computed(() => detail.value?.financial_summary || selected.value?.financial_summary)
const money = (minor, code) => {
  if (minor == null || !/^[A-Z]{3}$/.test(String(code || '').toUpperCase())) return '—'
  try { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: String(code).toUpperCase() }).format(Number(minor) / 100) }
  catch { return '—' }
}
const fmtDate = (date) => date ? new Date(date).toLocaleDateString('es-MX') : '—'
const filters = () => ({ search: search.value || undefined, client_id: clientId.value || undefined,
  reservation_id: reservationId.value || undefined, reference: reference.value || undefined,
  currency: currency.value || undefined, method: method.value || undefined, provider: provider.value || undefined,
  financial_status: financialStatus.value || undefined, contract_status: contractStatus.value || undefined,
  operational_status: operationalStatus.value || undefined, reconciliation_status: reconciliationStatus.value || undefined,
  from: dateFrom.value || undefined, to: dateTo.value || undefined, sort_by: sortBy.value, sort_direction: 'desc' })

async function load() {
  loading.value = true; error.value = ''
  try {
    const query = filters()
    const [list, indicatorPayload, transactionPayload, refundPayload, caps, auditPayload] = await Promise.all([
      listCharterFinance({ ...query, page: page.value, per_page: 25 }),
      getCharterFinanceIndicators(query),
      tab.value === 'transactions' ? listCharterFinanceTransactions({ ...query, page: transactionPage.value, per_page: 25 }) : Promise.resolve(null),
      listCharterRefunds({ per_page: 25 }).catch(() => ({ refunds: { data: [] } })), getCharterFinanceCapabilities(),
      listCharterFinanceAudit({ per_page: 25 }).catch(() => ({ audit: { data: [] } })),
    ])
    const result = list?.reservations || {}
    reservations.value = result.data || []
    pagination.value = result
    indicators.value = indicatorPayload || { currency_totals: {}, counts: {} }
    transactionRows.value = transactionPayload?.transactions?.data || []
    transactionPagination.value = transactionPayload?.transactions || null
    refunds.value = refundPayload?.refunds?.data || []
    auditEntries.value = auditPayload?.audit?.data || []
    capabilities.value = caps
  } catch (e) { error.value = e?.message || 'No fue posible cargar finanzas Charter.' }
  finally { loading.value = false }
}
function changeTab(next) { tab.value = next; if (next === 'transactions') { transactionPage.value = 1; load() } }
function clearFilters() {
  search.value = ''; currency.value = ''; provider.value = ''; reconciliationStatus.value = ''
  clientId.value = ''; reservationId.value = ''; reference.value = ''; method.value = ''
  financialStatus.value = ''; contractStatus.value = ''; operationalStatus.value = ''
  dateFrom.value = ''; dateTo.value = ''; sortBy.value = 'created_at'; page.value = 1; transactionPage.value = 1; load()
}
async function openReservation(row) {
  try { detail.value = await getCharterFinanceReservation(row.reservation.id) }
  catch (e) { error.value = e?.message || 'No fue posible abrir la reserva.' }
}
function openRefund(payment, transaction) {
  const operationKey = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
  refundTarget.value = { id: payment.id, transaction, currency: transaction.currency, provider: transaction.provider, idempotencyKey: `charter-refund-${payment.id}-${operationKey}` }
  refundAmount.value = ''
  refundReason.value = ''
  refundReference.value = ''
  refundEvidence.value = null
}
async function refund() {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(refundAmount.value).trim())
  if (!match || !refundReason.value.trim() || refundReason.value.trim().length < 8) {
    error.value = 'Indica un importe válido y un motivo de al menos 8 caracteres.'
    return
  }
  const amountMinor = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'))
  const confirmedRefund = Number(refundTarget.value.transaction.refund?.amount_minor || 0)
  if (amountMinor < 1 || amountMinor > Number(refundTarget.value.transaction.amount_minor) - confirmedRefund) {
    error.value = 'El importe supera el saldo no devuelto de este pago.'
    return
  }
  const confirmation = refundTarget.value.provider === 'manual'
    ? `Registrar devolución manual de ${money(amountMinor, refundTarget.value.currency)} con la referencia y evidencia adjuntas?`
    : `Solicitar devolución de ${money(amountMinor, refundTarget.value.currency)}? Stripe verificará la operación y Laravel conservará el estado pendiente hasta recibir confirmación.`
  if (!window.confirm(confirmation)) return
  try {
    if (refundTarget.value.provider === 'manual') {
      if (!refundReference.value.trim() || !refundEvidence.value) {
        error.value = 'La devolución manual requiere referencia y evidencia documental.'
        return
      }
      const formData = new FormData()
      formData.append('amount_minor', String(amountMinor)); formData.append('reason', refundReason.value.trim())
      formData.append('reference', refundReference.value.trim()); formData.append('evidence', refundEvidence.value)
      await requestManualCharterRefund(refundTarget.value.id, formData, refundTarget.value.idempotencyKey)
    } else {
      await requestCharterRefund(refundTarget.value.id, { amount_minor: amountMinor, reason: refundReason.value.trim() }, refundTarget.value.idempotencyKey)
    }
    refundTarget.value = null
    await load()
    if (detail.value?.reservation?.id) await openReservation({ reservation: detail.value.reservation })
  } catch (e) { error.value = e?.message || 'Laravel rechazó la solicitud de reembolso.' }
}
async function downloadContract() {
  try {
    const result = await downloadCharterContractPdf(detail.value.reservation.id)
    const url = URL.createObjectURL(result.blob)
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = result.fileName || `${detail.value.reservation.contract?.code || 'contrato-charter'}.pdf`; anchor.click()
    URL.revokeObjectURL(url)
  } catch (e) { error.value = e?.message || 'El documento no está disponible para descarga.' }
}
async function downloadEvidence(transaction) {
  const receiptId = /manual-receipt:(\d+)/.exec(String(transaction.reference || ''))?.[1]
  if (!receiptId) return
  try {
    const { blob } = await downloadCharterManualPaymentEvidence(receiptId)
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a')
    anchor.href = url; anchor.download = `comprobante-charter-${receiptId}`; anchor.click(); URL.revokeObjectURL(url)
  } catch (e) { error.value = e?.message || 'No se pudo descargar el comprobante autorizado.' }
}
async function downloadRefundEvidence(refund) {
  try {
    const result = await downloadCharterRefundEvidence(refund.id)
    const url = URL.createObjectURL(result.blob); const anchor = document.createElement('a')
    anchor.href = url; anchor.download = result.fileName || `charter-manual-refund-${refund.id}`; anchor.click(); URL.revokeObjectURL(url)
  } catch (e) { error.value = e?.message || 'No se pudo descargar la evidencia de devolución.' }
}
async function resolveException(exception) {
  const reason = window.prompt('Motivo y contexto de la conciliación basada en Stripe:')
  if (!reason || reason.trim().length < 12) return
  if (!window.confirm('Laravel consultará Stripe y solo resolverá la excepción si el PaymentIntent y su estado coinciden con evidencia financiera verificable.')) return
  try {
    await resolveCharterFinanceException(exception.id, reason.trim())
    await load()
    if (detail.value?.reservation?.id) await openReservation({ reservation: detail.value.reservation })
  } catch (e) { error.value = e?.message || 'La excepción continúa abierta; no se verificó evidencia suficiente.' }
}
onMounted(load)
</script>

<template>
  <section class="charter-finance">
    <header><div><small>ADMINISTRACIÓN FINANCIERA</small><h1>Charter · pagos y contratos</h1></div><button :disabled="loading" @click="load">Actualizar</button></header>
    <nav class="tabs"><button v-for="item in tabs" :key="item[0]" :class="{active:tab===item[0]}" @click="changeTab(item[0])">{{ item[1] }}</button></nav>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="filters"><input v-model="search" aria-label="Buscar" placeholder="Cliente o reserva" @keyup.enter="page=1;transactionPage=1;load()"><input v-model="clientId" aria-label="ID cliente" inputmode="numeric" placeholder="ID cliente"><input v-model="reservationId" aria-label="ID reservación" inputmode="numeric" placeholder="ID reservación"><input v-model="reference" aria-label="Referencia financiera" placeholder="Referencia financiera"><select v-model="currency"><option value="">Todas las monedas</option><option>MXN</option><option>USD</option></select><input v-model="method" aria-label="Método" placeholder="Método"><select v-model="provider"><option value="">Todos los proveedores</option><option value="stripe">Stripe</option><option value="manual">Manual</option></select><select v-model="financialStatus"><option value="">Todo estado financiero</option><option v-for="state in ['pending','partially_paid','processing','covered','partially_refunded','refunded','requires_review','information_unavailable']" :key="state" :value="state">{{ state }}</option></select><select v-model="contractStatus"><option value="">Todo estado contractual</option><option v-for="state in ['signature_pending','signed','signed_pdf_pending','inconsistent']" :key="state" :value="state">{{ state }}</option></select><input v-model="operationalStatus" aria-label="Estado operativo" placeholder="Estado operativo"><select v-model="reconciliationStatus"><option value="">Toda conciliación</option><option value="open">Excepción abierta</option><option value="review">Requiere revisión</option><option value="clear">Sin revisión</option></select><label>Desde<input v-model="dateFrom" type="date"></label><label>Hasta<input v-model="dateTo" type="date"></label><select v-model="sortBy" aria-label="Ordenar"><option value="created_at">Fecha</option><option value="reservation_code">Reservación</option><option value="amount_minor">Importe</option><option value="status">Estado</option></select><button @click="page=1;transactionPage=1;load()">Filtrar</button><button class="quiet" @click="clearFilters">Limpiar</button></div>
    <div v-if="loading" class="muted">Cargando información financiera…</div>
    <template v-else>
      <div v-if="tab==='overview'" class="overview">
        <p class="muted">Indicadores del conjunto filtrado. Fechas: creación de reservación; moneda contractual; sin conversión.</p>
        <p v-if="!Object.keys(indicators.currency_totals || {}).length" class="muted">Sin importes por moneda para estos filtros.</p>
        <div v-for="(values, code) in indicators.currency_totals" :key="code" class="currency-summary"><strong>{{ code }}</strong><div v-for="item in [['Contratado','contracted_minor'],['Cobrado','collected_minor'],['Reembolsado','refunded_minor'],['Neto','net_minor'],['Saldo','contractual_balance_due_minor'],['Conciliación','reconciliation_pending_minor'],['Sobrepago','overpaid_minor']]" :key="item[1]"><small>{{ item[0] }}</small><b>{{ money(values[item[1]],code) }}</b></div></div>
        <div class="count-strip"><span>Reservaciones <b>{{ indicators.counts?.reservations ?? '—' }}</b></span><span>En proceso <b>{{ indicators.counts?.processing_operations ?? '—' }}</b></span><span>Excepciones abiertas <b>{{ indicators.counts?.open_exceptions ?? '—' }}</b></span><span>Contratos firmados <b>{{ indicators.counts?.signed_contracts ?? '—' }}</b></span><span>Pendientes <b>{{ indicators.counts?.pending_contracts ?? '—' }}</b></span><span>Montos desconocidos <b>{{ indicators.counts?.unknown_financial_amounts ?? '—' }}</b></span></div>
        <div class="table-wrap"><table><thead><tr><th>Reserva</th><th>Cliente</th><th>Moneda</th><th>Contratado</th><th>Cobrado</th><th>Reembolsado</th><th>Neto</th><th>Saldo</th><th>Conciliación</th></tr></thead><tbody><tr v-for="row in reservations" :key="row.reservation.id" @click="openReservation(row)"><td>{{ row.reservation.code || row.reservation.id }}</td><td>{{ row.reservation.client_name || row.reservation.client_email || '—' }}</td><td>{{ row.financial_summary.obligation.currency || '—' }}</td><td>{{ money(row.financial_summary.obligation.amount_minor,row.financial_summary.obligation.currency) }}</td><td>{{ money(row.financial_summary.totals.confirmed_collected_minor,row.financial_summary.obligation.currency) }}</td><td>{{ money(row.financial_summary.totals.confirmed_refunded_minor,row.financial_summary.obligation.currency) }}</td><td>{{ money(row.financial_summary.totals.net_received_minor,row.financial_summary.obligation.currency) }}</td><td>{{ money(row.financial_summary.totals.contractual_balance_due_minor,row.financial_summary.obligation.currency) }}</td><td><span :class="row.financial_summary.reconciliation_required?'attention':'ok'">{{ row.financial_summary.reconciliation_required ? 'Revisar' : 'Conciliado' }}</span></td></tr><tr v-if="!reservations.length"><td colspan="9">Sin reservaciones Charter.</td></tr></tbody></table></div>
      </div>
      <div v-else-if="tab==='transactions'" class="detail-layout">
        <div class="table-wrap"><table><thead><tr><th>Identificador</th><th>Reserva</th><th>Cliente</th><th>Método / proveedor</th><th>Importe</th><th>Estado</th><th>Conciliación</th><th>Reembolso</th><th>Fecha</th></tr></thead><tbody><tr v-for="tx in transactionRows" :key="tx.id" @click="openReservation({reservation:{id:tx.reservation_id,code:tx.reservation_code}})"><td>{{ tx.transaction_id || tx.reference || tx.operation_id || '—' }}</td><td>{{ tx.reservation_code || tx.reservation_id }}</td><td>{{ tx.client_name || tx.client_email || '—' }}</td><td>{{ tx.method || '—' }} / {{ tx.provider || '—' }}</td><td>{{ money(tx.amount_minor,tx.currency) }}</td><td>{{ tx.status }}</td><td>{{ tx.reconciliation_status }}</td><td>{{ tx.refund?.status || '—' }} · {{ money(tx.refund?.amount_minor,tx.currency) }}</td><td>{{ fmtDate(tx.confirmed_at || tx.created_at) }}</td></tr><tr v-if="!transactionRows.length"><td colspan="9">Sin transacciones con estos filtros.</td></tr></tbody></table></div>
        <aside v-if="summary" class="detail"><button class="close" @click="detail=null">Cerrar</button><h3>Reserva {{ detail.reservation?.code || detail.reservation?.id }}</h3><p>{{ detail.reservation?.client?.name }} · {{ detail.reservation?.route || 'Ruta no disponible' }} · {{ detail.reservation?.aircraft || '—' }}</p><dl><dt>Contrato</dt><dd>{{ summary.contractual_status }} · {{ detail.reservation?.contract?.status || '—' }}</dd><dt>Firma</dt><dd>{{ fmtDate(detail.reservation?.contract?.signed_at) }}</dd><dt>Estado financiero</dt><dd>{{ summary.financial_status }}</dd><dt>Estado operativo</dt><dd>{{ summary.operational_status }}</dd><dt>PDF firmado</dt><dd>{{ summary.contract?.signed_pdf_status }}</dd><dt>Saldo</dt><dd>{{ money(summary.totals.contractual_balance_due_minor,summary.obligation.currency) }}</dd></dl><button v-if="detail.reservation?.contract?.pdf_available && capabilities.can_view_contract_documents" @click="downloadContract">Descargar contrato</button><button v-if="capabilities.can_register_manual_payment" @click="manualReservation={id:detail.reservation.id,reservationId:detail.reservation.id,code:detail.reservation.code,raw:{currency:summary.obligation.currency,reservation:{id:detail.reservation.id,currency:summary.obligation.currency}}}">Registrar pago manual</button><h4>Operaciones</h4><p v-for="tx in summary.transactions" :key="tx.transaction_id">{{ tx.source }} · {{ tx.status }} · {{ money(tx.amount_minor,tx.currency) }}<button v-if="tx.provider==='stripe' && tx.status==='confirmed' && tx.payment_id" :disabled="!capabilities.can_request_refund" @click="openRefund({id:tx.payment_id},tx)">Devolución Stripe</button><button v-if="tx.provider==='manual' && tx.status==='confirmed' && tx.payment_id" :disabled="!capabilities.can_request_manual_refund" @click="openRefund({id:tx.payment_id},tx)">Registrar devolución manual</button><button v-if="tx.evidence_available && capabilities.can_view_evidence" @click="downloadEvidence(tx)">Ver comprobante</button></p><h4>Excepciones</h4><p v-for="exception in summary.exceptions" :key="exception.id">{{ exception.code }} · {{ exception.status }}<button v-if="exception.status==='open' && capabilities.can_resolve_exceptions" @click="resolveException(exception)">Conciliar con Stripe</button></p></aside>
      </div>
      <div v-else-if="tab==='refunds'" class="table-wrap"><table><thead><tr><th>Reembolso</th><th>Reserva</th><th>Pago</th><th>Proveedor</th><th>Importe</th><th>Motivo</th><th>Estado</th><th>Base de confirmación</th><th>Administrador</th><th>Fecha</th><th>Evidencia</th></tr></thead><tbody><tr v-for="refund in refunds" :key="refund.id"><td>{{ refund.stripe_refund_id || refund.id }}</td><td>{{ refund.reservation_id }}</td><td>{{ refund.payment_id }}</td><td>{{ refund.provider }}</td><td>{{ money(refund.amount_minor,refund.currency) }}</td><td>{{ refund.reason }}</td><td>{{ refund.status }}</td><td>{{ refund.provider==='manual'?'Evidencia revisada por administrador; no conciliada con banco':'Respuesta verificada de Stripe' }}</td><td>{{ refund.requester?.name || refund.requested_by }}</td><td>{{ fmtDate(refund.created_at) }}</td><td><button v-if="refund.provider==='manual' && refund.evidence_available && capabilities.can_view_refund_evidence" @click="downloadRefundEvidence(refund)">Descargar</button><span v-else>—</span></td></tr><tr v-if="!refunds.length"><td colspan="11">Sin reembolsos registrados.</td></tr></tbody></table></div>
      <div v-else-if="tab==='contracts'" class="table-wrap"><table><thead><tr><th>Cliente</th><th>Reservación</th><th>Estado contractual</th><th>Firma</th><th>Importe</th><th>Estado financiero</th><th>Documento</th></tr></thead><tbody><tr v-for="row in reservations" :key="row.reservation.id" @click="openReservation(row)"><td>{{ row.reservation.client_name || row.reservation.client_email || '—' }}</td><td>{{ row.reservation.code || row.reservation.id }}</td><td>{{ row.financial_summary.contractual_status }}</td><td>{{ row.financial_summary.contract?.signature_verified ? 'Firmado' : row.financial_summary.contractual_status }}</td><td>{{ money(row.financial_summary.obligation.amount_minor,row.financial_summary.obligation.currency) }}</td><td>{{ row.financial_summary.financial_status }}</td><td>{{ row.financial_summary.contract?.signed_pdf_status }}</td></tr><tr v-if="!reservations.length"><td colspan="7">Sin contratos con estos filtros.</td></tr></tbody></table></div>
      <div v-else-if="tab==='audit'" class="table-wrap"><table><thead><tr><th>Fecha</th><th>Administrador</th><th>Acción</th><th>Entidad</th><th>Resultado</th><th>Descripción</th></tr></thead><tbody><tr v-for="entry in auditEntries" :key="entry.id"><td>{{ fmtDate(entry.created_at) }}</td><td>{{ entry.user?.name || entry.admin_user_id || '—' }}</td><td>{{ entry.action }}</td><td>{{ entry.entity }} · {{ entry.entity_id }}</td><td>{{ entry.result }}</td><td>{{ entry.description }}</td></tr><tr v-if="!auditEntries.length"><td colspan="6">Sin historial financiero.</td></tr></tbody></table></div>
      <div v-else class="table-wrap"><table><thead><tr><th>Reserva</th><th>Cliente</th><th>Estado</th><th>Importe pendiente</th><th>Incidencias</th><th>Acción</th></tr></thead><tbody><tr v-for="row in reservations.filter(r=>r.financial_summary.reconciliation_required)" :key="row.reservation.id"><td>{{ row.reservation.code || row.reservation.id }}</td><td>{{ row.reservation.client_name || '—' }}</td><td>Requiere revisión</td><td>{{ money(row.financial_summary.totals.reconciliation_pending_minor,row.financial_summary.obligation.currency) }}</td><td>{{ row.financial_summary.reconciliation_codes.join(', ') }}</td><td><button @click="openReservation(row)">Revisar evidencia</button></td></tr></tbody></table><p class="muted">No se cierra una excepción desde esta vista; requiere evidencia verificable y registro de conciliación en Laravel.</p></div>
      <footer v-if="tab==='transactions' && transactionPagination"><button :disabled="!transactionPagination.prev_page_url" @click="transactionPage--;load()">Anterior</button><span>Página {{ transactionPagination.current_page }} / {{ transactionPagination.last_page }} · {{ transactionPagination.total }} movimientos</span><button :disabled="!transactionPagination.next_page_url" @click="transactionPage++;load()">Siguiente</button></footer>
      <footer v-else-if="pagination"><button :disabled="!pagination.prev_page_url" @click="page--;load()">Anterior</button><span>Página {{ pagination.current_page }} / {{ pagination.last_page }}</span><button :disabled="!pagination.next_page_url" @click="page++;load()">Siguiente</button></footer>
    </template>
  </section>
  <CharterManualPaymentDialog v-if="manualReservation" :reservation="manualReservation" :can-confirm="capabilities.can_register_manual_payment" @close="manualReservation=null" @updated="load" />
  <div v-if="refundTarget" class="refund-backdrop" @click.self="refundTarget=null"><section class="refund-dialog" role="dialog" aria-modal="true" aria-labelledby="refund-title"><h2 id="refund-title">{{ refundTarget.provider==='manual'?'Registrar devolución manual':'Solicitar reembolso Stripe' }}</h2><p>Pago {{ refundTarget.id }} · Disponible hasta {{ money(Number(refundTarget.transaction.amount_minor)-Number(refundTarget.transaction.refund?.amount_minor||0),refundTarget.currency) }}</p><label>Importe ({{ refundTarget.currency }})<input v-model="refundAmount" type="number" min="0.01" step="0.01" required></label><label>Motivo<textarea v-model="refundReason" minlength="8" maxlength="500" required /></label><template v-if="refundTarget.provider==='manual'"><label>Referencia de devolución<input v-model="refundReference" maxlength="200" required></label><label>Evidencia (PDF, JPG o PNG)<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" required @change="refundEvidence=$event.target.files?.[0]||null"></label><p class="muted">Se registrará como devolución manual respaldada por evidencia administrativa; no se enviará a Stripe.</p></template><p v-else class="muted">El estado solo avanzará con confirmación verificable de Stripe.</p><footer><button @click="refundTarget=null">Cancelar</button><button :disabled="refundTarget.provider==='manual'?!capabilities.can_request_manual_refund:!capabilities.can_request_refund" @click="refund">{{ refundTarget.provider==='manual'?'Registrar devolución':'Solicitar reembolso' }}</button></footer></section></div>
</template>

<style scoped>
.charter-finance{padding:16px;color:#182230;min-width:0}.charter-finance header{display:flex;align-items:center;justify-content:space-between}.charter-finance h1{font-size:20px;margin:4px 0 12px}.charter-finance small{font-size:10px;letter-spacing:.12em;color:#64748b}.tabs,.filters,footer{display:flex;align-items:center;gap:8px;margin:10px 0}.tabs{flex-wrap:wrap}.filters{flex-wrap:wrap}.tabs button,.filters button,.charter-finance header button,footer button,.detail button{border:1px solid #d5dce5;border-radius:6px;background:white;padding:7px 10px;cursor:pointer}.tabs .active{background:#162a43;color:white}.filters input{min-width:150px;max-width:220px;flex:1}.filters input,.filters select{border:1px solid #d5dce5;border-radius:6px;padding:7px;font-size:12px}.filters label{font-size:11px;color:#64748b}.filters label input{display:block}.filters .quiet{color:#475569}.currency-summary{display:flex;align-items:stretch;gap:5px;margin:8px 0;padding:7px;border:1px solid #e2e8f0;border-radius:7px;overflow:auto}.currency-summary>strong{align-self:center;padding:0 8px;color:#173f73}.currency-summary>div{display:grid;gap:3px;min-width:105px;padding:5px 8px;border-left:1px solid #edf0f4}.currency-summary small{letter-spacing:0}.currency-summary b{font-size:13px}.count-strip{display:flex;flex-wrap:wrap;gap:8px 16px;padding:7px 2px;margin-bottom:10px;font-size:11px;color:#64748b}.count-strip b{color:#27374a}.table-wrap{overflow:auto;border:1px solid #e2e8f0;border-radius:8px;max-width:100%}.table-wrap table{width:100%;border-collapse:collapse;font-size:12px;white-space:nowrap}.table-wrap th,.table-wrap td{text-align:left;padding:8px 9px;border-bottom:1px solid #edf0f4}.table-wrap th{background:#f7f9fb;color:#475569}.table-wrap tbody tr{cursor:pointer}.table-wrap tbody tr:hover{background:#f7fbff}.ok,.attention{font-size:11px;border-radius:20px;padding:3px 8px}.ok{background:#e8f6ee;color:#187443}.attention{background:#fff4df;color:#9a5c00}.detail-layout{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:12px;min-width:0}.detail{border:1px solid #e2e8f0;border-radius:8px;padding:12px;font-size:12px;min-width:0}.detail h3{font-size:16px}.detail dl{display:grid;grid-template-columns:1fr 1fr;gap:7px}.detail dt{color:#64748b}.detail dd{margin:0}.detail .close{float:right}.detail p button{margin-left:6px;padding:3px 6px}.muted{color:#64748b;font-size:12px}.error{color:#b42318;background:#fff1f0;padding:8px;border-radius:6px}.refund-backdrop{position:fixed;inset:0;z-index:1200;background:#0b172a66;display:grid;place-items:center;padding:16px}.refund-dialog{width:min(440px,100%);padding:18px;background:white;border-radius:10px;box-shadow:0 18px 60px #0b172a40}.refund-dialog h2{font-size:18px;margin:0 0 8px}.refund-dialog label{display:grid;gap:5px;margin:12px 0;font-size:12px}.refund-dialog input,.refund-dialog textarea{border:1px solid #d5dce5;border-radius:6px;padding:9px;font:inherit}.refund-dialog textarea{min-height:76px;resize:vertical}.refund-dialog footer{justify-content:flex-end}.refund-dialog footer button:last-child{background:#173f73;color:white;border-color:#173f73}@media(max-width:800px){.detail-layout{grid-template-columns:1fr}.filters input{min-width:min(100%,220px);flex:1}.currency-summary{align-items:flex-start}.currency-summary>div{min-width:88px}.charter-finance{padding:10px}}
</style>
