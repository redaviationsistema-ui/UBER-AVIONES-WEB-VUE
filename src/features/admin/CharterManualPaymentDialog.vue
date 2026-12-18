<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  downloadCharterManualPaymentEvidence,
  getCharterFinancialSummary,
  getCharterManualPaymentAuthorization,
  getCharterManualPayments,
  registerCharterManualPayment,
} from './charterManualPaymentsApi'

const props = defineProps({ reservation: { type: Object, required: true }, canConfirm: Boolean })
const emit = defineEmits(['close', 'updated'])
const methods = [
  { value: 'bank_transfer', label: 'Transferencia bancaria' },
  { value: 'wire_transfer', label: 'Transferencia internacional' },
  { value: 'cashier_check', label: 'Cheque de caja' },
]
const busy = ref(false)
const receiptsBusy = ref(false)
const resultMessage = ref('')
const errorMessage = ref('')
const validationErrors = ref({})
const receipts = ref([])
const receiptsLoaded = ref(false)
const financialSummary = ref(null)
const summaryLoading = ref(true)
const paymentAuthorization = ref(null)
const terminalReview = ref(false)
const pendingFormData = ref(null)
const receivedAtDefault = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
const reservationCurrency = String(props.reservation.raw?.reservation?.currency || props.reservation.raw?.currency || 'USD').toUpperCase()
const form = ref({ method: methods[0].value, institution: '', reference: '', amount_received: '', currency: reservationCurrency, received_at: receivedAtDefault, notes: '', evidence: null })
const idempotencyKey = ref('')
const canClose = computed(() => !idempotencyKey.value || terminalReview.value)
const canRegister = computed(() => props.canConfirm && receiptsLoaded.value && !summaryLoading.value
  && financialSummary.value?.obligation?.available === true && paymentAuthorization.value?.authorized === true && !terminalReview.value)
const maxEvidenceBytes = 10 * 1024 * 1024
const id = computed(() => props.reservation.reservationId || props.reservation.id)
const amount = computed(() => financialSummary.value?.obligation?.amount ?? null)
const currency = computed(() => String(financialSummary.value?.obligation?.currency || '—').toUpperCase())
const confirmedAmount = computed(() => financialSummary.value?.totals?.confirmed_collected ?? null)
const balance = computed(() => financialSummary.value?.totals?.contractual_balance_due ?? null)
const contractState = computed(() => financialSummary.value?.contractual_status || 'No disponible')
const financeState = computed(() => financialSummary.value?.financial_status || 'No disponible')
const operationalState = computed(() => financialSummary.value?.operational_status || 'No disponible')
const receiptAmount = (minor) => {
  if (!Number.isSafeInteger(Number(minor)) || Number(minor) < 0) return 'No disponible'
  const value = Number(minor)
  return `${Math.trunc(value / 100)}.${String(value % 100).padStart(2, '0')}`
}

function createKey() {
  return globalThis.crypto?.randomUUID?.() || `charter-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

async function loadReceipts() {
  if (!props.canConfirm) return
  receiptsBusy.value = true
  try { receipts.value = await getCharterManualPayments({ reservation_id: id.value, per_page: 100 }) }
  catch (error) {
    terminalReview.value = true
    resultMessage.value = 'No se pudo consultar el estado financiero en Laravel; no se habilitarán nuevos registros.'
    errorMessage.value = error.message || 'No se pudieron consultar los comprobantes.'
    await loadPaymentAuthorization()
  }
  finally { receiptsBusy.value = false; receiptsLoaded.value = true }
  if (receipts.value.some((receipt) => String(receipt.status || '').toLowerCase() === 'review_required')) {
    terminalReview.value = true
    resultMessage.value = 'Existe un comprobante pendiente de revisión financiera. Laravel debe resolverlo antes de otro registro.'
    await loadPaymentAuthorization()
  }
}

async function loadPaymentAuthorization() {
  try {
    paymentAuthorization.value = await getCharterManualPaymentAuthorization(id.value)
    if (!paymentAuthorization.value?.authorized) {
      terminalReview.value = true
      resultMessage.value = 'Laravel no autoriza iniciar otro pago para esta reservación. Revisa el bloqueo financiero antes de continuar.'
    }
  } catch (error) {
    terminalReview.value = true
    paymentAuthorization.value = { authorized: false, blocking_reasons: ['authorization_unavailable'] }
    errorMessage.value = error.message || 'No se pudo consultar la autorización financiera en Laravel.'
  }
}

async function loadFinancialSummary() {
  summaryLoading.value = true
  try {
    financialSummary.value = await getCharterFinancialSummary(id.value)
    if (!idempotencyKey.value && financialSummary.value?.obligation?.currency) {
      form.value.currency = financialSummary.value.obligation.currency
    }
  } catch (error) {
    terminalReview.value = true
    financialSummary.value = null
    errorMessage.value = error.message || 'No se pudo consultar el resumen financiero oficial.'
  } finally { summaryLoading.value = false }
}

function onEvidence(event) {
  const file = event.target.files?.[0] || null
  if (file && file.size > maxEvidenceBytes) {
    form.value.evidence = null
    event.target.value = ''
    errorMessage.value = 'El backend acepta comprobantes de hasta 10 MiB.'
    return
  }
  errorMessage.value = ''
  form.value.evidence = file
}

async function submit() {
  if (busy.value || terminalReview.value || !canRegister.value) return
  if (!idempotencyKey.value) {
    idempotencyKey.value = createKey()
    pendingFormData.value = new FormData()
    for (const field of ['method', 'institution', 'reference', 'amount_received', 'currency', 'received_at', 'notes']) pendingFormData.value.append(field, String(form.value[field] || ''))
    if (form.value.evidence) pendingFormData.value.append('evidence', form.value.evidence)
  }
  busy.value = true
  errorMessage.value = ''
  validationErrors.value = {}
  try {
    const response = await registerCharterManualPayment(id.value, pendingFormData.value, idempotencyKey.value)
    if (response.outcome === 'review_required' || response.financially_covered === false) {
      terminalReview.value = true
      resultMessage.value = 'Comprobante recibido; requiere revisión financiera. El saldo no se considera cubierto.'
      await loadReceipts()
      if (!paymentAuthorization.value) await loadPaymentAuthorization()
      await loadFinancialSummary()
      return
    }
    if (!['confirmed'].includes(response.outcome) || response.financially_covered !== true) throw new Error('Laravel no confirmó la cobertura financiera de esta operación.')
    resultMessage.value = response.confirmation_basis === 'admin_evidence_not_bank_verified'
      ? 'Pago registrado y obligación cubierta por Laravel mediante evidencia administrativa; esto no equivale a verificación bancaria. Se actualizarán los datos oficiales de la reservación.'
      : 'Pago manual confirmado por Laravel. Se actualizarán los datos oficiales de la reservación.'
    idempotencyKey.value = ''
    pendingFormData.value = null
    await loadReceipts()
    await loadFinancialSummary()
    await loadPaymentAuthorization()
    emit('updated', response)
  } catch (error) {
    const status = Number(error?.status || 0)
    if (status === 403) {
      errorMessage.value = 'Tu usuario no tiene permiso financiero Charter.'
      idempotencyKey.value = ''
      pendingFormData.value = null
    }
    else if (status === 409) {
      const reasons = Array.isArray(error.payload?.blocking_reasons) ? error.payload.blocking_reasons.join(', ') : ''
      errorMessage.value = `${error.payload?.code || 'conflicto_financiero'}: ${error.message}${reasons ? ` (${reasons})` : ''}`
      terminalReview.value = true
      await loadPaymentAuthorization()
      await loadFinancialSummary()
    }
    else if (status === 422) {
      validationErrors.value = error.payload?.errors || {}
      errorMessage.value = error.message || 'Revisa los campos del formulario.'
      idempotencyKey.value = ''
      pendingFormData.value = null
    } else if (status === 202) {
      terminalReview.value = true
      resultMessage.value = 'La operación requiere revisión. No se habilitará un segundo registro desde esta pantalla.'
    } else {
      // Retain the operation key and all fields: a retry must be the same idempotent request.
      errorMessage.value = `${error.message || 'No se pudo confirmar el resultado.'} La operación puede ser incierta; reintentar conservará la misma clave idempotente.`
    }
  } finally { busy.value = false }
}

async function downloadEvidence(receipt) {
  try {
    const { blob } = await downloadCharterManualPaymentEvidence(receipt.id)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `comprobante-charter-${receipt.id}`
    link.click()
    URL.revokeObjectURL(url)
  } catch (error) { errorMessage.value = error.message || 'No se pudo descargar el comprobante autorizado.' }
}

onMounted(() => { void Promise.all([loadReceipts(), loadFinancialSummary(), loadPaymentAuthorization()]) })
</script>

<template>
  <div class="manual-payment-backdrop" role="presentation" @click.self="canClose && emit('close')">
    <section class="manual-payment-dialog" role="dialog" aria-modal="true" aria-labelledby="manual-payment-title">
      <header><div><p class="eyebrow">CHARTER · REGISTRO FINANCIERO</p><h2 id="manual-payment-title">Reservación #{{ id }}</h2></div><button class="close" type="button" aria-label="Cerrar" :disabled="!canClose" @click="emit('close')">×</button></header>
      <div class="reservation-summary">
        <span><small>Cliente</small><b>{{ props.reservation.clientName }}</b></span>
        <span><small>Importe contratado</small><b>{{ summaryLoading ? 'Consultando…' : amount ?? 'No disponible' }} {{ currency }}</b></span>
        <span><small>Importe confirmado</small><b>{{ summaryLoading ? 'Consultando…' : confirmedAmount ?? 'No disponible' }} {{ currency }}</b></span>
        <span><small>Saldo contractual</small><b>{{ summaryLoading ? 'Consultando…' : balance ?? 'No disponible' }} {{ currency }}</b></span>
        <span><small>Contrato</small><b>{{ contractState }}</b></span>
        <span><small>Finanzas</small><b>{{ financeState }}</b></span>
        <span><small>Operación</small><b>{{ operationalState }}</b></span>
      </div>
      <p v-if="!canConfirm" class="notice error">Tu usuario no tiene permiso para registrar pagos Charter.</p>
      <p v-if="canConfirm && !summaryLoading && financialSummary?.obligation?.available !== true" class="notice error">El importe contractual no está disponible desde el resumen financiero de Laravel; no se habilitará otro registro.</p>
      <p v-if="resultMessage" class="notice success" role="status">{{ resultMessage }}</p>
      <p v-if="errorMessage" class="notice error" role="alert">{{ errorMessage }}</p>
      <form v-if="canRegister" class="payment-form" @submit.prevent="submit">
        <label>Método<select v-model="form.method" :disabled="busy || Boolean(idempotencyKey)" required><option v-for="method in methods" :key="method.value" :value="method.value">{{ method.label }}</option></select><small v-if="validationErrors.method">{{ validationErrors.method[0] }}</small></label>
        <label>Institución<input v-model="form.institution" :disabled="busy || Boolean(idempotencyKey)" maxlength="160"><small v-if="validationErrors.institution">{{ validationErrors.institution[0] }}</small></label>
        <label>Referencia<input v-model="form.reference" :disabled="busy || Boolean(idempotencyKey)" maxlength="200"><small v-if="validationErrors.reference">{{ validationErrors.reference[0] }}</small></label>
        <label>Importe recibido<input v-model="form.amount_received" :disabled="busy || Boolean(idempotencyKey)" inputmode="decimal" maxlength="32" required><small v-if="validationErrors.amount_received">{{ validationErrors.amount_received[0] }}</small></label>
        <label>Moneda<input v-model="form.currency" :disabled="busy || Boolean(idempotencyKey)" minlength="3" maxlength="3" required><small v-if="validationErrors.currency">{{ validationErrors.currency[0] }}</small></label>
        <label>Fecha de recepción<input v-model="form.received_at" :disabled="busy || Boolean(idempotencyKey)" type="datetime-local" required><small v-if="validationErrors.received_at">{{ validationErrors.received_at[0] }}</small></label>
        <label class="wide">Comprobante (máximo 10 MiB)<input type="file" :disabled="busy || Boolean(idempotencyKey)" @change="onEvidence"><small v-if="validationErrors.evidence">{{ validationErrors.evidence[0] }}</small></label>
        <label class="wide">Observaciones<textarea v-model="form.notes" :disabled="busy || Boolean(idempotencyKey)" maxlength="4000" rows="2" /></label>
        <footer class="wide"><button type="button" class="secondary" :disabled="!canClose" @click="emit('close')">Cerrar</button><button type="submit" :disabled="busy || !canConfirm">{{ busy ? 'Enviando…' : idempotencyKey ? 'Reintentar misma operación' : 'Registrar pago manual' }}</button></footer>
      </form>
      <p v-if="paymentAuthorization && terminalReview" class="notice error">Autorización backend: {{ paymentAuthorization.authorized ? 'habilitada' : (paymentAuthorization.blocking_reasons || []).join(', ') || 'bloqueada' }}</p>
      <section v-if="canConfirm" class="receipts"><h3>Comprobantes registrados</h3><p v-if="receiptsBusy">Consultando Laravel…</p><p v-else-if="!receipts.length">Sin comprobantes registrados.</p><article v-for="receipt in receipts" :key="receipt.id"><span>#{{ receipt.id }} · {{ receipt.method }} · {{ receiptAmount(receipt.amount_minor) }} {{ receipt.currency }} · {{ receipt.status }} · {{ receipt.received_at || receipt.created_at }} · referencia terminada en {{ receipt.reference_last4 || '—' }} · admin {{ receipt.confirmed_by || receipt.created_by || '—' }}</span><button v-if="receipt.evidence_url" type="button" class="link" @click="downloadEvidence(receipt)">Descargar</button></article></section>
    </section>
  </div>
</template>

<style scoped>
.manual-payment-backdrop{position:fixed;inset:0;z-index:1200;background:#10182799;display:grid;place-items:center;padding:1rem}.manual-payment-dialog{width:min(760px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:18px;padding:1.25rem;box-shadow:0 24px 80px #10182740;color:#172033}.manual-payment-dialog header,.manual-payment-dialog footer{display:flex;align-items:center;justify-content:space-between;gap:.7rem}.manual-payment-dialog h2{font-size:1.2rem;margin:.15rem 0}.eyebrow{font-size:.68rem;letter-spacing:.11em;color:#64748b;margin:0}.close{border:0;background:none;font-size:1.5rem;cursor:pointer}.reservation-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.65rem;background:#f5f7fa;border-radius:12px;padding:.8rem;margin:1rem 0}.reservation-summary span{min-width:0}.reservation-summary small,.reservation-summary b{display:block}.reservation-summary small{color:#64748b;font-size:.7rem}.reservation-summary b{font-size:.8rem;overflow-wrap:anywhere}.payment-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}.payment-form label{display:grid;gap:.25rem;font-size:.78rem;font-weight:600}.payment-form input,.payment-form select,.payment-form textarea{min-width:0;width:100%;border:1px solid #ccd4df;border-radius:8px;padding:.55rem;background:white;color:#172033}.payment-form label small{color:#b42318}.wide{grid-column:1/-1}.payment-form footer{justify-content:flex-end;margin-top:.2rem}.payment-form button,.receipts button{border:0;border-radius:8px;padding:.6rem .85rem;background:#173f73;color:#fff;cursor:pointer}.payment-form button:disabled{opacity:.55;cursor:wait}.payment-form button.secondary{background:#e9edf3;color:#24324a}.notice{padding:.65rem .8rem;border-radius:9px;font-size:.82rem}.notice.success{background:#eaf7ef;color:#17643a}.notice.error{background:#fff0ef;color:#9b2420}.receipts{border-top:1px solid #e3e7ee;margin-top:1rem;padding-top:.65rem}.receipts h3{font-size:.9rem}.receipts article{display:flex;justify-content:space-between;align-items:center;gap:.7rem;border-top:1px solid #eef0f4;padding:.55rem 0;font-size:.75rem}.receipts article span{overflow-wrap:anywhere}.receipts button.link{background:none;color:#174f8c;padding:.3rem}@media(max-width:600px){.manual-payment-dialog{padding:1rem}.reservation-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.payment-form{grid-template-columns:1fr}.payment-form .wide{grid-column:auto}.receipts article{align-items:flex-start;flex-direction:column}}
</style>
