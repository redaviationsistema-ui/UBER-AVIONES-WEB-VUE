<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { emptyLegContractError, emptyLegContractsApi } from './emptyLegContractsApi'

const route = useRoute()
const stateLabels = {
  draft: 'Borrador',
  pending_approval: 'Pendiente de aprobación',
  approved: 'Aprobada',
  active: 'Activa',
  superseded: 'Sustituida',
  retired: 'Retirada',
  pending_settlement: 'Pendiente de liquidación',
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
const financialLabels = {
  unpaid: 'Sin pago',
  processing: 'En proceso',
  partially_paid: 'Pago parcial',
  paid: 'Liquidado',
  refund_pending: 'Reembolso pendiente',
  partially_refunded: 'Reembolso parcial',
  refunded: 'Reembolsado',
  review_required: 'Revisión requerida',
}
const eventLabels = {
  empty_leg_contract_template_created: 'Borrador contractual creado',
  empty_leg_contract_template_submitted: 'Versión enviada a revisión',
  empty_leg_contract_template_approved: 'Versión aprobada',
  empty_leg_contract_template_activated: 'Versión activada',
  empty_leg_contract_template_retired: 'Versión retirada',
  generation_started: 'Generación iniciada',
  generation_completed: 'Documento generado',
  generation_reused: 'Documento existente reutilizado',
  generation_failed: 'Falló la generación',
  generation_blocked: 'Generación bloqueada',
  empty_leg_contract_document_downloaded: 'Documento descargado',
  empty_leg_contract_signed_document_downloaded: 'Documento firmado descargado',
}
const reasonLabels = {
  booking_not_confirmed: 'La reservación aún no está confirmada.',
  passengers_incomplete: 'Faltan datos de pasajeros.',
  settlement_not_confirmed: 'La liquidación no está confirmada.',
  refund_or_financial_review: 'La reservación tiene un reembolso o revisión financiera.',
  financial_review_open: 'Hay una revisión financiera pendiente.',
  approved_template_unavailable: 'No hay una plantilla aprobada y activa.',
}
const metrics = [
  ['eligible_reservations_without_contract', 'Elegibles sin contrato'],
  ['reservations_pending_settlement', 'Pendientes de liquidación'],
  ['contracts_pending_generation', 'Pendientes de generación'],
  ['documents_available', 'Documentos disponibles'],
  ['contracts_pending_signature', 'Pendientes de firma'],
  ['contracts_signed', 'Firmados'],
  ['contracts_cancelled', 'Cancelados'],
  ['contracts_with_errors', 'Con errores'],
  ['templates_pending_approval', 'Plantillas por aprobar'],
  ['signed_documents_available', 'Documentos firmados disponibles'],
  ['contracts_total', 'Contratos registrados'],
]
const tabs = [
  { id: 'contracts', label: 'Contratos' },
  { id: 'templates', label: 'Plantillas y versiones' },
  { id: 'audit', label: 'Auditoría' },
]
const form = reactive({ version: '', legalName: '', identification: '', contact: '' })
const sections = ref([{ title: '', body: '' }])
const activeTab = ref('contracts')
const summary = ref(null)
const summaryError = ref('')
const summaryLoading = ref(false)
const templates = ref(null)
const templatesLoading = ref(false)
const templatesError = ref('')
const templateFilters = reactive({ version: '', status: '', page: 1 })
const selectedTemplate = ref(null)
const templateLoading = ref(false)
const templateError = ref('')
const contracts = ref(null)
const contractsLoading = ref(false)
const contractsError = ref('')
const contractFilters = reactive({ folio: '', status: '', signature_status: '', financial_status: '', page: 1 })
const selectedContract = ref(null)
const contractLoading = ref(false)
const contractError = ref('')
const events = ref(null)
const eventsLoading = ref(false)
const eventsError = ref('')
const eventPage = ref(1)
const busy = ref('')
const error = ref('')
const notice = ref('')
const approvalReference = ref('')
const preview = ref(null)
const downloadBusy = ref('')
const objectUrls = new Set()
const refreshVersion = ref(0)
const selectedAuditType = computed(() => (selectedContract.value ? 'contract' : 'template'))
const selectedAuditRecord = computed(() => selectedContract.value || selectedTemplate.value)
const eventPages = computed(() => events.value?.last_page || 1)

function unwrap(response, key) {
  const value = response?.[key]
  if (!value || typeof value !== 'object') throw new Error('Laravel devolvió una respuesta incompleta.')
  return value
}

function displayState(value) {
  return stateLabels[value] || value || 'Sin estado'
}

function displayFinancial(value) {
  return financialLabels[value] || value || 'Sin información'
}

function displayDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function displayRoute(contract) {
  const origin = contract?.route?.origin?.city || contract?.route?.origin?.code || 'Origen'
  const destination =
    contract?.route?.destination?.city || contract?.route?.destination?.code || 'Destino'
  return `${origin} → ${destination}`
}

function displayReason(reason) {
  return reasonLabels[reason] || 'La operación requiere revisión administrativa.'
}

function addSection() {
  sections.value.push({ title: '', body: '' })
}

function removeSection(index) {
  if (sections.value.length > 1) sections.value.splice(index, 1)
}

function requestQuery(filters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== null && value !== undefined),
  )
}

async function loadSummary(signal) {
  summaryLoading.value = true
  summaryError.value = ''
  try {
    summary.value = unwrap(await emptyLegContractsApi.summary(signal), 'summary')
  } catch (failure) {
    if (!signal?.aborted) summaryError.value = emptyLegContractError(failure)
  } finally {
    if (!signal?.aborted) summaryLoading.value = false
  }
}

async function loadTemplates(signal) {
  templatesLoading.value = true
  templatesError.value = ''
  try {
    const result = unwrap(
      await emptyLegContractsApi.templates(
        requestQuery({ ...templateFilters, per_page: 12 }),
        signal,
      ),
      'templates',
    )
    if (!Array.isArray(result.data)) throw new Error('Laravel devolvió una lista de plantillas inválida.')
    templates.value = result
  } catch (failure) {
    if (!signal?.aborted) templatesError.value = emptyLegContractError(failure)
  } finally {
    if (!signal?.aborted) templatesLoading.value = false
  }
}

async function loadContracts(signal) {
  contractsLoading.value = true
  contractsError.value = ''
  try {
    const result = unwrap(
      await emptyLegContractsApi.contracts(
        requestQuery({ ...contractFilters, per_page: 12 }),
        signal,
      ),
      'contracts',
    )
    if (!Array.isArray(result.data)) throw new Error('Laravel devolvió una lista de contratos inválida.')
    contracts.value = result
  } catch (failure) {
    if (!signal?.aborted) contractsError.value = emptyLegContractError(failure)
  } finally {
    if (!signal?.aborted) contractsLoading.value = false
  }
}

async function refreshAll() {
  await Promise.all([loadSummary(), loadTemplates(), loadContracts()])
}

async function loadTemplate(id) {
  if (!id) return
  selectedTemplate.value = null
  templateLoading.value = true
  templateError.value = ''
  try {
    selectedTemplate.value = unwrap(await emptyLegContractsApi.template(id), 'template')
  } catch (failure) {
    templateError.value = emptyLegContractError(failure)
  } finally {
    templateLoading.value = false
  }
}

async function loadContract(id) {
  if (!id) return
  selectedContract.value = null
  contractLoading.value = true
  contractError.value = ''
  try {
    selectedContract.value = unwrap(await emptyLegContractsApi.contract(id), 'contract')
  } catch (failure) {
    contractError.value = emptyLegContractError(failure)
  } finally {
    contractLoading.value = false
  }
}

async function loadEvents(page = 1) {
  const record = selectedAuditRecord.value
  if (!record?.id) {
    events.value = null
    return
  }
  eventPage.value = page
  eventsLoading.value = true
  eventsError.value = ''
  try {
    const result =
      selectedAuditType.value === 'contract'
        ? await emptyLegContractsApi.contractEvents(record.id, { per_page: 20, page })
        : await emptyLegContractsApi.templateEvents(record.id, { per_page: 20, page })
    events.value = unwrap(result, 'events')
  } catch (failure) {
    eventsError.value = emptyLegContractError(failure)
  } finally {
    eventsLoading.value = false
  }
}

async function selectContract(contract, openAudit = false) {
  if (!contract?.id) return
  activeTab.value = 'contracts'
  selectedTemplate.value = null
  await loadContract(contract.id)
  if (openAudit) activeTab.value = 'audit'
}

async function selectTemplate(template) {
  if (!template?.id) return
  activeTab.value = 'templates'
  selectedContract.value = null
  approvalReference.value = ''
  await loadTemplate(template.id)
}

function validId(id) {
  const value = String(id || '')
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
}

function changePage(kind, delta) {
  const paginator = kind === 'templates' ? templates.value : contracts.value
  const filters = kind === 'templates' ? templateFilters : contractFilters
  const next = filters.page + delta
  if (next < 1 || next > (paginator?.last_page || 1)) return
  filters.page = next
  if (kind === 'templates') loadTemplates()
  else loadContracts()
}

function searchTemplates() {
  templateFilters.page = 1
  loadTemplates()
}

function searchContracts() {
  contractFilters.page = 1
  loadContracts()
}

function createDraft() {
  const payload = {
    version: form.version.trim(),
    company_snapshot: {
      legal_name: form.legalName.trim(),
      identification: form.identification.trim(),
      contact: form.contact.trim(),
    },
    legal_sections: sections.value.map(({ title, body }) => ({
      title: title.trim(),
      body: body.trim(),
    })),
  }
  return runTemplateAction('create', () => emptyLegContractsApi.createDraft(payload), 'Se creó el borrador.')
}

async function runTemplateAction(action, task, success) {
  if (busy.value) return
  busy.value = action
  error.value = ''
  notice.value = ''
  try {
    const response = await task()
    const template = unwrap(response, 'template')
    const id = template.id
    await Promise.all([loadSummary(), loadTemplates()])
    if (id) await loadTemplate(id)
    if (action === 'create') activeTab.value = 'templates'
    notice.value = `${success} El listado y las métricas se actualizaron desde Laravel.`
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    busy.value = ''
  }
}

function submitTemplate() {
  if (!selectedTemplate.value?.actions?.submit) return
  return runTemplateAction(
    'submit',
    () => emptyLegContractsApi.submit(selectedTemplate.value.id),
    'La versión se envió a revisión.',
  )
}

function approveTemplate() {
  const template = selectedTemplate.value
  if (!template?.actions?.approve) return
  const reference = approvalReference.value.trim()
  if (reference.length < 8) return
  if (!window.confirm('¿Confirmas aprobar esta versión con la referencia ingresada?')) return
  return runTemplateAction(
    'approve',
    () => emptyLegContractsApi.approve(template.id, reference),
    'Laravel confirmó la aprobación.',
  )
}

function activateTemplate() {
  const template = selectedTemplate.value
  if (!template?.actions?.activate) return
  if (!window.confirm('¿Confirmas activar esta versión para contratos nuevos?')) return
  return runTemplateAction(
    'activate',
    () => emptyLegContractsApi.activate(template.id),
    'Laravel confirmó la activación.',
  )
}

function retireTemplate() {
  const template = selectedTemplate.value
  if (!template?.actions?.retire) return
  if (!window.confirm('¿Confirmas retirar esta versión?')) return
  return runTemplateAction(
    'retire',
    () => emptyLegContractsApi.retire(template.id),
    'Laravel confirmó el retiro.',
  )
}

function rememberObjectUrl(blob) {
  const url = URL.createObjectURL(blob)
  objectUrls.add(url)
  return url
}

function revokeObjectUrl(url) {
  if (!url || !objectUrls.has(url)) return
  URL.revokeObjectURL(url)
  objectUrls.delete(url)
}

async function previewDocument(document, signed = false) {
  if (!(signed ? document?.actions?.download_signed_document : document?.actions?.download_document))
    return
  const id = selectedContract.value?.id
  if (!id) return
  downloadBusy.value = `preview-${signed ? 'signed' : 'current'}`
  error.value = ''
  try {
    const result = await emptyLegContractsApi.downloadPdf(id, signed)
    if (!(result?.blob instanceof Blob)) throw new Error('Laravel no devolvió un documento válido.')
    if (preview.value?.url) revokeObjectUrl(preview.value.url)
    preview.value = {
      url: rememberObjectUrl(result.blob),
      name: result.fileName || (signed ? 'contrato-firmado.pdf' : 'contrato.pdf'),
    }
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    downloadBusy.value = ''
  }
}

async function downloadDocument(document, signed = false) {
  if (!(signed ? document?.actions?.download_signed_document : document?.actions?.download_document))
    return
  const id = selectedContract.value?.id
  if (!id) return
  downloadBusy.value = `download-${signed ? 'signed' : 'current'}`
  error.value = ''
  try {
    const result = await emptyLegContractsApi.downloadPdf(id, signed)
    if (!(result?.blob instanceof Blob)) throw new Error('Laravel no devolvió un documento válido.')
    const url = rememberObjectUrl(result.blob)
    const anchor = documentCreateAnchor()
    anchor.href = url
    anchor.download = result.fileName || (signed ? 'contrato-firmado.pdf' : 'contrato.pdf')
    anchor.click()
    window.setTimeout(() => revokeObjectUrl(url), 60_000)
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    downloadBusy.value = ''
  }
}

function documentCreateAnchor() {
  return window.document.createElement('a')
}

function closePreview() {
  if (preview.value?.url) revokeObjectUrl(preview.value.url)
  preview.value = null
}

function openAuditForTemplate() {
  if (!selectedTemplate.value) return
  activeTab.value = 'audit'
}

function openAuditForContract() {
  if (!selectedContract.value) return
  activeTab.value = 'audit'
}

function eventLabel(value) {
  return eventLabels[value] || 'Actualización contractual'
}

function resultLabel(event) {
  if (event.result === 'success') return 'Correcto'
  if (event.result === 'blocked') return 'Bloqueado'
  if (event.result === 'failure' || event.result === 'failed') return 'Fallido'
  return event.result || 'Registrado'
}

onMounted(() => {
  refreshAll()
})

watch(
  () => route.query.contract_id,
  async (value) => {
    if (!validId(value)) return
    await selectContract({ id: value })
  },
  { immediate: true },
)

watch(activeTab, async (tab) => {
  if (tab === 'audit' && selectedAuditRecord.value) await loadEvents(1)
})

watch(refreshVersion, refreshAll)

onUnmounted(() => {
  for (const url of objectUrls) URL.revokeObjectURL(url)
  objectUrls.clear()
})
</script>

<template>
  <section class="ael ael-contracts" :aria-busy="summaryLoading || templatesLoading || contractsLoading">
    <header class="ael-header ael-contract-header">
      <div>
        <nav aria-label="Empty Legs" class="ael-contract-nav">
          <RouterLink :to="{ name: 'admin-empty-legs', params: { id: '' } }">Publicaciones</RouterLink>
          <RouterLink :to="{ name: 'admin-empty-leg-bookings' }">Reservaciones</RouterLink>
          <RouterLink :to="{ name: 'admin-empty-leg-finances' }">Finanzas</RouterLink>
          <RouterLink to="/admin/empty-legs/operacion">Centro operativo</RouterLink>
        </nav>
        <h1>Contratos Empty Legs</h1>
        <p>Plantillas, documentos y seguimiento contractual desde Laravel.</p>
      </div>
      <button class="ael-button" type="button" :disabled="busy.length > 0 || summaryLoading" @click="refreshVersion++">
        Actualizar
      </button>
    </header>

    <section class="ael-contract-metrics" aria-label="Resumen contractual" :aria-busy="summaryLoading">
      <p v-if="summaryLoading && !summary" class="ael-panel" role="status">Cargando métricas…</p>
      <p v-else-if="summaryError" class="ael-error" role="alert">{{ summaryError }}</p>
      <template v-else-if="summary">
        <template v-for="[key, label] in metrics" :key="key">
          <article v-if="summary[key] !== undefined" class="ael-contract-metric">
            <span>{{ label }}</span>
            <strong>{{ summary[key] }}</strong>
          </article>
        </template>
        <details v-if="Object.keys(summary.templates_by_status || {}).length" class="ael-contract-template-counts">
          <summary>Plantillas por estado</summary>
          <span v-for="(total, status) in summary.templates_by_status" :key="status">{{ displayState(status) }}: {{ total }}</span>
        </details>
      </template>
    </section>

    <nav class="ael-contract-tabs" aria-label="Secciones contractuales">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="ael-button"
        :class="{ 'ael-contract-tab-active': activeTab === tab.id }"
        type="button"
        :aria-current="activeTab === tab.id ? 'page' : undefined"
        @click="activeTab = tab.id"
      >{{ tab.label }}</button>
    </nav>

    <p v-if="error" class="ael-error" role="alert">{{ error }}</p>
    <p v-if="notice" class="ael-contract-notice" role="status">{{ notice }}</p>

    <section v-if="activeTab === 'contracts'" class="ael-contract-layout" aria-label="Contratos">
      <div class="ael-contract-main">
        <section class="ael-panel">
          <div class="ael-contract-section-heading">
            <div><h2>Contratos</h2><p>Consulta contratos existentes; las reservaciones sin contrato se cuentan en el resumen.</p></div>
          </div>
          <form class="ael-contract-filters" @submit.prevent="searchContracts">
            <label>Folio<input v-model.trim="contractFilters.folio" maxlength="80" /></label>
            <label>Estado contractual
              <select v-model="contractFilters.status">
                <option value="">Todos</option>
                <option v-for="key in ['pending_settlement','pending_requirements','template_pending','available_to_generate','generating','document_available','pending_signature','signing','signed','cancelled','generation_failed']" :key="key" :value="key">{{ displayState(key) }}</option>
              </select>
            </label>
            <label>Estado de firma
              <select v-model="contractFilters.signature_status">
                <option value="">Todos</option>
                <option v-for="key in ['not_started','pending','sent','signing','signed','failed']" :key="key" :value="key">{{ displayState(key) }}</option>
              </select>
            </label>
            <label>Estado financiero
              <select v-model="contractFilters.financial_status">
                <option value="">Todos</option>
                <option v-for="(label, key) in financialLabels" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
            <button class="ael-button ael-primary" type="submit" :disabled="contractsLoading">Filtrar</button>
          </form>
          <p v-if="contractsLoading" class="ael-contract-muted" role="status">Cargando contratos…</p>
          <p v-else-if="contractsError" class="ael-error" role="alert">{{ contractsError }}</p>
          <p v-else-if="!contracts?.data?.length" class="ael-contract-empty" role="status">No hay contratos que coincidan con los filtros.</p>
          <div v-else class="ael-contract-records">
            <article v-for="item in contracts.data" :key="item.id" class="ael-contract-record" :class="{ 'is-selected': selectedContract?.id === item.id }">
              <div class="ael-contract-record-main">
                <strong>{{ item.folio || item.booking?.folio || `Contrato #${item.id}` }}</strong>
                <span>{{ displayRoute(item) }}</span>
                <small>Reservación #{{ item.booking_id }} · {{ item.client?.name || 'Cliente' }} · {{ item.provider?.name || 'Proveedor' }}</small>
              </div>
              <div class="ael-contract-record-meta">
                <span class="ael-contract-chip">{{ displayState(item.status) }}</span>
                <small>{{ displayFinancial(item.booking?.financial_status) }} · Firma: {{ displayState(item.signature_status) }}</small>
                <small>{{ item.template_version || 'Sin versión' }} · {{ displayDate(item.flight?.departure_at) }}</small>
              </div>
              <button v-if="item.actions?.view" class="ael-button" type="button" @click="selectContract(item)">Ver detalle</button>
            </article>
          </div>
          <div v-if="contracts && contracts.last_page > 1" class="ael-contract-pager">
            <button class="ael-button" type="button" :disabled="contractsLoading || contracts.current_page <= 1" @click="changePage('contracts', -1)">Anterior</button>
            <span>Página {{ contracts.current_page }} de {{ contracts.last_page }} · {{ contracts.total }} contratos</span>
            <button class="ael-button" type="button" :disabled="contractsLoading || contracts.current_page >= contracts.last_page" @click="changePage('contracts', 1)">Siguiente</button>
          </div>
        </section>
      </div>

      <section v-if="selectedContract || contractLoading || contractError" class="ael-panel ael-contract-detail" aria-label="Detalle contractual">
        <p v-if="contractLoading" role="status">Cargando detalle contractual…</p>
        <p v-else-if="contractError" class="ael-error" role="alert">{{ contractError }}</p>
        <template v-else-if="selectedContract">
          <div class="ael-contract-section-heading"><div><h2>{{ selectedContract.folio || `Contrato #${selectedContract.id}` }}</h2><p>{{ displayRoute(selectedContract) }}</p></div><button class="ael-button" type="button" @click="openAuditForContract">Eventos</button></div>
          <dl class="ael-contract-facts">
            <div><dt>Reservación</dt><dd>#{{ selectedContract.booking_id }} · {{ selectedContract.booking?.folio || '—' }}</dd></div>
            <div><dt>Estado financiero</dt><dd>{{ displayFinancial(selectedContract.booking?.financial_status) }}</dd></div>
            <div><dt>Estado contractual</dt><dd>{{ displayState(selectedContract.status) }}</dd></div>
            <div><dt>Firma</dt><dd>{{ displayState(selectedContract.signature_status) }}</dd></div>
            <div><dt>Plantilla / versión</dt><dd>{{ selectedContract.template_version || '—' }} · documento {{ selectedContract.document_version ?? '—' }}</dd></div>
            <div><dt>Generado</dt><dd>{{ displayDate(selectedContract.generated_at) }}</dd></div>
            <div><dt>Firmado</dt><dd>{{ displayDate(selectedContract.signed_at) }}</dd></div>
          </dl>
          <ul v-if="selectedContract.reasons?.length" class="ael-contract-reasons">
            <li v-for="reason in selectedContract.reasons" :key="reason">{{ displayReason(reason) }}</li>
          </ul>
          <div v-if="selectedContract.documents?.length" class="ael-contract-documents">
            <h3>Documentos</h3>
            <div v-for="document in selectedContract.documents" :key="document.version" class="ael-contract-document-row">
              <span>Versión {{ document.version }} · {{ displayState(document.signature_status) }}</span>
              <div>
                <button v-if="document.version === selectedContract.document_version && document.actions?.download_document" class="ael-button" type="button" :disabled="downloadBusy.length > 0" @click="previewDocument(document)">{{ downloadBusy === 'preview-current' ? 'Abriendo…' : 'Ver PDF' }}</button>
                <button v-if="document.version === selectedContract.document_version && document.actions?.download_document" class="ael-button" type="button" :disabled="downloadBusy.length > 0" @click="downloadDocument(document)">{{ downloadBusy === 'download-current' ? 'Descargando…' : 'Descargar PDF' }}</button>
                <button v-if="document.version === selectedContract.document_version && document.actions?.download_signed_document" class="ael-button" type="button" :disabled="downloadBusy.length > 0" @click="previewDocument(document, true)">Ver firmado</button>
                <button v-if="document.version === selectedContract.document_version && document.actions?.download_signed_document" class="ael-button" type="button" :disabled="downloadBusy.length > 0" @click="downloadDocument(document, true)">Descargar firmado</button>
                <span v-if="!document.document_available && !document.signed_document_available" class="ael-contract-muted">Documento no disponible</span>
              </div>
            </div>
          </div>
          <p v-else class="ael-contract-muted">Este registro aún no tiene documentos disponibles.</p>
          <div class="ael-contract-actions"><button v-if="selectedContract.actions?.view_history" class="ael-button" type="button" @click="openAuditForContract">Consultar historial</button></div>
        </template>
      </section>
    </section>

    <section v-else-if="activeTab === 'templates'" class="ael-contract-layout" aria-label="Plantillas y versiones">
      <div class="ael-contract-main">
        <section class="ael-panel">
          <div class="ael-contract-section-heading"><div><h2>Plantillas y versiones</h2><p>Selecciona una versión de Laravel para ver su contenido y acciones disponibles.</p></div></div>
          <form class="ael-contract-filters" @submit.prevent="searchTemplates">
            <label>Versión<input v-model.trim="templateFilters.version" maxlength="80" /></label>
            <label>Estado
              <select v-model="templateFilters.status">
                <option value="">Todos</option>
                <option v-for="(label, key) in Object.fromEntries(Object.entries(stateLabels).slice(0, 6))" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
            <button class="ael-button ael-primary" type="submit" :disabled="templatesLoading">Buscar</button>
          </form>
          <p v-if="templatesLoading" class="ael-contract-muted" role="status">Cargando versiones…</p>
          <p v-else-if="templatesError" class="ael-error" role="alert">{{ templatesError }}</p>
          <p v-else-if="!templates?.data?.length" class="ael-contract-empty" role="status">No hay versiones con estos filtros.</p>
          <div v-else class="ael-contract-records">
            <article v-for="item in templates.data" :key="item.id" class="ael-contract-record" :class="{ 'is-selected': selectedTemplate?.id === item.id }">
              <div class="ael-contract-record-main"><strong>{{ item.version }}</strong><span>{{ displayState(item.status) }}</span><small>Creada {{ displayDate(item.created_at) }} · {{ item.responsible?.created_by || 'Responsable sin indicar' }}</small></div>
              <div class="ael-contract-record-meta"><small>Envío {{ displayDate(item.submitted_at) }}</small><small>Aprobación {{ displayDate(item.approved_at) }}</small></div>
              <button v-if="item.actions?.view" class="ael-button" type="button" @click="selectTemplate(item)">Revisar</button>
            </article>
          </div>
          <div v-if="templates && templates.last_page > 1" class="ael-contract-pager">
            <button class="ael-button" type="button" :disabled="templatesLoading || templates.current_page <= 1" @click="changePage('templates', -1)">Anterior</button>
            <span>Página {{ templates.current_page }} de {{ templates.last_page }} · {{ templates.total }} versiones</span>
            <button class="ael-button" type="button" :disabled="templatesLoading || templates.current_page >= templates.last_page" @click="changePage('templates', 1)">Siguiente</button>
          </div>
        </section>

        <section class="ael-panel ael-contract-create">
          <h2>Crear borrador</h2>
          <p>Usa contenido legal revisado. Crear un borrador no lo aprueba ni lo activa.</p>
          <form class="ael-contract-create-form" @submit.prevent="createDraft">
            <label>Versión<input v-model.trim="form.version" required maxlength="80" pattern="[A-Za-z0-9._-]+" autocomplete="off" /></label>
            <label>Nombre legal<input v-model.trim="form.legalName" required maxlength="200" /></label>
            <label>Identificación legal<input v-model.trim="form.identification" required maxlength="120" /></label>
            <label>Contacto legal<input v-model.trim="form.contact" required maxlength="300" /></label>
            <fieldset v-for="(section, index) in sections" :key="index" class="ael-contract-section"><legend>Cláusula {{ index + 1 }}</legend><label>Título<input v-model.trim="section.title" required maxlength="160" /></label><label>Contenido<textarea v-model.trim="section.body" required minlength="20" maxlength="12000" rows="3" /></label><button v-if="sections.length > 1" class="ael-button" type="button" @click="removeSection(index)">Quitar cláusula</button></fieldset>
            <div class="ael-contract-actions"><button class="ael-button" type="button" @click="addSection">Añadir cláusula</button><button class="ael-button ael-primary" type="submit" :disabled="Boolean(busy)">{{ busy === 'create' ? 'Creando…' : 'Crear borrador' }}</button></div>
          </form>
        </section>
      </div>

      <section v-if="selectedTemplate || templateLoading || templateError" class="ael-panel ael-contract-detail" aria-label="Detalle de plantilla">
        <p v-if="templateLoading" role="status">Cargando versión…</p>
        <p v-else-if="templateError" class="ael-error" role="alert">{{ templateError }}</p>
        <template v-else-if="selectedTemplate">
          <div class="ael-contract-section-heading"><div><h2>{{ selectedTemplate.version }}</h2><p>{{ displayState(selectedTemplate.status) }} · {{ displayDate(selectedTemplate.created_at) }}</p></div><button class="ael-button" type="button" @click="openAuditForTemplate">Historial</button></div>
          <dl class="ael-contract-facts"><div><dt>Creada por</dt><dd>{{ selectedTemplate.responsible?.created_by || '—' }}</dd></div><div><dt>Enviada por</dt><dd>{{ selectedTemplate.responsible?.submitted_by || '—' }}</dd></div><div><dt>Aprobada por</dt><dd>{{ selectedTemplate.responsible?.approved_by || '—' }}</dd></div><div><dt>Enviada</dt><dd>{{ displayDate(selectedTemplate.submitted_at) }}</dd></div><div><dt>Referencia</dt><dd>{{ selectedTemplate.approval_reference || '—' }}</dd></div><div><dt>Aprobada</dt><dd>{{ displayDate(selectedTemplate.approved_at) }}</dd></div><div><dt>Activada</dt><dd>{{ displayDate(selectedTemplate.activated_at) }}</dd></div><div><dt>Retirada</dt><dd>{{ displayDate(selectedTemplate.retired_at) }}</dd></div></dl>
          <section v-if="selectedTemplate.actions?.view_content" class="ael-contract-template-content"><h3>Identidad legal</h3><dl class="ael-contract-facts"><div><dt>Empresa</dt><dd>{{ selectedTemplate.company_snapshot?.legal_name || '—' }}</dd></div><div><dt>Identificación</dt><dd>{{ selectedTemplate.company_snapshot?.identification || '—' }}</dd></div><div><dt>Contacto</dt><dd>{{ selectedTemplate.company_snapshot?.contact || '—' }}</dd></div></dl><h3>Contenido contractual</h3><article v-for="(section, index) in selectedTemplate.legal_sections || []" :key="`${index}-${section.title}`" class="ael-contract-legal-section"><h4>{{ section.title }}</h4><p>{{ section.body }}</p></article></section>
          <label v-if="selectedTemplate.actions?.approve" class="ael-contract-approval-input">Referencia de aprobación<input v-model.trim="approvalReference" minlength="8" maxlength="160" /></label>
          <div class="ael-contract-actions"><button v-if="selectedTemplate.actions?.submit" class="ael-button" type="button" :disabled="busy.length > 0" @click="submitTemplate">{{ busy === 'submit' ? 'Enviando…' : 'Enviar a revisión' }}</button><button v-if="selectedTemplate.actions?.approve" class="ael-button" type="button" :disabled="busy.length > 0 || approvalReference.trim().length < 8" @click="approveTemplate">{{ busy === 'approve' ? 'Aprobando…' : 'Aprobar versión' }}</button><button v-if="selectedTemplate.actions?.activate" class="ael-button ael-primary" type="button" :disabled="busy.length > 0" @click="activateTemplate">{{ busy === 'activate' ? 'Activando…' : 'Activar versión' }}</button><button v-if="selectedTemplate.actions?.retire" class="ael-button" type="button" :disabled="busy.length > 0" @click="retireTemplate">{{ busy === 'retire' ? 'Retirando…' : 'Retirar versión' }}</button><button v-if="selectedTemplate.actions?.view_history" class="ael-button" type="button" @click="openAuditForTemplate">Consultar historial</button></div>
          <p v-if="selectedTemplate.actions?.edit === false" class="ael-contract-muted">Las versiones enviadas o históricas son inmutables. Crea un borrador para proponer contenido nuevo.</p>
        </template>
      </section>
    </section>

    <section v-else class="ael-panel ael-contract-audit" aria-label="Auditoría contractual">
      <div class="ael-contract-section-heading"><div><h2>Auditoría</h2><p>Eventos del registro seleccionado desde Contratos o Plantillas y versiones.</p></div><span v-if="selectedAuditRecord" class="ael-contract-chip">{{ selectedAuditType === 'contract' ? 'Contrato' : 'Plantilla' }} #{{ selectedAuditRecord.id }}</span></div>
      <p v-if="!selectedAuditRecord" class="ael-contract-empty" role="status">Selecciona un contrato o una plantilla para consultar sus eventos.</p>
      <p v-else-if="eventsLoading" role="status">Cargando eventos…</p>
      <p v-else-if="eventsError" class="ael-error" role="alert">{{ eventsError }}</p>
      <p v-else-if="!events?.data?.length" class="ael-contract-empty" role="status">Este registro todavía no tiene eventos de auditoría.</p>
      <ol v-else class="ael-contract-event-list">
        <li v-for="event in events.data" :key="event.id" class="ael-contract-event">
          <div><strong>{{ eventLabel(event.event) }}</strong><span>{{ displayDate(event.date) }} · {{ event.responsible || 'Sistema' }}</span></div>
          <span class="ael-contract-chip">{{ resultLabel(event) }}</span>
          <p v-if="event.from_status || event.to_status">{{ displayState(event.from_status) }} → {{ displayState(event.to_status) }}</p>
          <p v-if="event.reason">Motivo: {{ event.reason }}</p>
          <p v-if="event.approval_reference">Referencia: {{ event.approval_reference }}</p>
        </li>
      </ol>
      <div v-if="events && events.last_page > 1" class="ael-contract-pager"><button class="ael-button" type="button" :disabled="eventsLoading || eventPage <= 1" @click="loadEvents(eventPage - 1)">Anterior</button><span>Página {{ events.current_page }} de {{ events.last_page }}</span><button class="ael-button" type="button" :disabled="eventsLoading || eventPage >= eventPages" @click="loadEvents(eventPage + 1)">Siguiente</button></div>
    </section>

    <div v-if="preview" class="ael-contract-preview-backdrop" role="presentation" @click.self="closePreview">
      <section class="ael-contract-preview" role="dialog" aria-modal="true" aria-label="Vista previa del documento contractual">
        <header><h2>{{ preview.name }}</h2><button class="ael-button" type="button" @click="closePreview">Cerrar</button></header>
        <iframe :src="preview.url" title="Documento contractual PDF" />
      </section>
    </div>
  </section>
</template>

<style scoped>
.ael-contract-header,
.ael-contract-section-heading,
.ael-contract-record,
.ael-contract-document-row,
.ael-contract-event > div,
.ael-contract-preview header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}
.ael-contract-header { align-items: flex-end; }
.ael-contract-nav,
.ael-contract-tabs,
.ael-contract-actions,
.ael-contract-document-row > div { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.ael-contract-nav { margin-bottom: 0.45rem; }
.ael-contract-header h1 { margin: 0; }
.ael-contract-header p,
.ael-contract-section-heading p { margin: 0.25rem 0 0; color: var(--ael-muted, #5b6874); }
.ael-contract-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 0.55rem; margin: 0.8rem 0; }
.ael-contract-metric { display: grid; gap: 0.25rem; padding: 0.65rem 0.75rem; border: 1px solid var(--ael-border); border-radius: 0.55rem; background: var(--ael-surface, #fff); }
.ael-contract-metric span,.ael-contract-muted,.ael-contract-record small,.ael-contract-event > div span { color: var(--ael-muted, #5b6874); font-size: 0.88rem; }
.ael-contract-metric strong { font-size: 1.15rem; }
.ael-contract-template-counts { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; align-items: center; padding: 0.35rem 0.1rem; font-size: 0.9rem; }
.ael-contract-template-counts summary { cursor: pointer; font-weight: 600; }
.ael-contract-tabs { margin: 0.7rem 0; border-bottom: 1px solid var(--ael-border); padding-bottom: 0.55rem; }
.ael-contract-tab-active { outline: 2px solid #c8943d; outline-offset: 1px; }
.ael-contract-layout { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(18rem, 0.8fr); gap: 0.8rem; align-items: start; }
.ael-contract-main { display: grid; gap: 0.8rem; min-width: 0; }
.ael-contract-section-heading { align-items: flex-start; margin-bottom: 0.7rem; }
.ael-contract-section-heading h2,.ael-contract-section-heading p { margin-top: 0; }
.ael-contract-filters,.ael-contract-create-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 0.6rem; align-items: end; margin-bottom: 0.75rem; }
.ael-contract-filters label,.ael-contract-create-form label,.ael-contract-approval-input { display: grid; gap: 0.3rem; }
.ael-contract-filters input,.ael-contract-filters select,.ael-contract-create-form input,.ael-contract-create-form textarea,.ael-contract-approval-input input { box-sizing: border-box; width: 100%; min-width: 0; border: 1px solid var(--ael-border); border-radius: 0.45rem; padding: 0.52rem 0.6rem; font: inherit; background: #fff; color: #17263a; }
.ael-contract-records { display: grid; gap: 0.45rem; }
.ael-contract-record { display: grid; grid-template-columns: minmax(0, 1fr) minmax(8rem, auto) auto; padding: 0.65rem; border: 1px solid var(--ael-border); border-radius: 0.5rem; gap: 0.6rem; }
.ael-contract-record.is-selected { border-color: #c8943d; }
.ael-contract-record-main,.ael-contract-record-meta { display: grid; gap: 0.2rem; min-width: 0; }
.ael-contract-chip { display: inline-flex; align-items: center; width: fit-content; border-radius: 999px; background: #edf2f5; padding: 0.2rem 0.55rem; font-size: 0.82rem; }
.ael-contract-pager { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-top: 0.75rem; }
.ael-contract-pager span { text-align: center; font-size: 0.9rem; }
.ael-contract-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr)); gap: 0.5rem; margin: 0.5rem 0 0.75rem; }
.ael-contract-facts div { min-width: 0; border-bottom: 1px solid var(--ael-border); padding: 0.35rem 0; }
.ael-contract-facts dt { color: var(--ael-muted, #5b6874); font-size: 0.82rem; }
.ael-contract-facts dd { margin: 0.12rem 0 0; overflow-wrap: anywhere; }
.ael-contract-documents h3,.ael-contract-template-content h3 { margin-bottom: 0.35rem; }
.ael-contract-document-row { align-items: flex-start; border-top: 1px solid var(--ael-border); padding: 0.55rem 0; }
.ael-contract-reasons { padding-left: 1.2rem; }
.ael-contract-legal-section { border-top: 1px solid var(--ael-border); padding: 0.4rem 0; }
.ael-contract-legal-section p { white-space: pre-wrap; overflow-wrap: anywhere; }
.ael-contract-section { grid-column: 1 / -1; display: grid; gap: 0.5rem; min-width: 0; border: 1px solid var(--ael-border); border-radius: 0.5rem; }
.ael-contract-create > p { margin-top: -0.3rem; }
.ael-contract-create-form { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.ael-contract-create-form .ael-contract-actions { grid-column: 1 / -1; }
.ael-contract-notice { color: #175b43; }
.ael-contract-empty { border: 1px dashed var(--ael-border); border-radius: 0.5rem; padding: 0.8rem; color: var(--ael-muted, #5b6874); }
.ael-contract-event-list { display: grid; gap: 0.5rem; padding: 0; list-style: none; }
.ael-contract-event { border-top: 1px solid var(--ael-border); padding: 0.65rem 0; }
.ael-contract-event > div { justify-content: flex-start; flex-wrap: wrap; }
.ael-contract-event p { margin: 0.3rem 0 0; }
.ael-contract-preview-backdrop { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 1rem; background: rgb(13 25 39 / 72%); }
.ael-contract-preview { display: grid; grid-template-rows: auto minmax(0, 1fr); width: min(75rem, 100%); height: min(88vh, 60rem); padding: 0.8rem; border-radius: 0.6rem; background: #fff; }
.ael-contract-preview iframe { width: 100%; height: 100%; border: 1px solid var(--ael-border); }
@media (max-width: 850px) { .ael-contract-layout { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 640px) {
  .ael-contract-header,.ael-contract-record,.ael-contract-document-row { align-items: flex-start; flex-direction: column; }
  .ael-contract-record { display: grid; grid-template-columns: minmax(0, 1fr); }
  .ael-contract-create-form { grid-template-columns: minmax(0, 1fr); }
  .ael-contract-pager { flex-wrap: wrap; justify-content: center; }
  .ael-contract-pager span { width: 100%; order: -1; }
}
</style>
