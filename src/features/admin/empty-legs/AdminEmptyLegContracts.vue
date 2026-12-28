<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { emptyLegContractError, emptyLegContractsApi } from './emptyLegContractsApi'

const route = useRoute()
const stateLabels = {
  draft: 'Borrador',
  pending_approval: 'Pendiente de aprobación',
  rejected: 'Rechazada',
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
  empty_leg_contract_template_rejected: 'Versión rechazada',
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
  deposit_not_confirmed: 'Laravel aún no confirma el anticipo requerido.',
  settlement_not_confirmed: 'La liquidación no está confirmada.',
  refund_or_financial_review: 'La reservación tiene un reembolso o revisión financiera.',
  financial_review_open: 'Hay una revisión financiera pendiente.',
  approved_template_unavailable: 'No hay una plantilla aprobada y activa.',
  test_booking_contracts_disabled: 'Esta reserva TEST necesita autorización contractual individual vigente.',
  test_contract_exception_revoked: 'Un administrador revocó el permiso contractual de esta reserva TEST.',
  demo_database_identity_unverified: 'Laravel no verificó la identidad de la base DEMO; la generación TEST permanece bloqueada.',
  docusign_test_unavailable: 'DocuSign TEST no está configurado para firmar.',
  docusign_test_webhook_unavailable: 'Falta el webhook HMAC de DocuSign TEST.',
  docusign_live_unavailable: 'DocuSign LIVE no está configurado para firmar.',
  docusign_live_webhook_unavailable: 'Falta el webhook HMAC de DocuSign LIVE.',
  test_signature_disabled: 'La firma está deshabilitada para esta reservación de prueba.',
  document_integrity_invalid: 'La integridad del documento requiere revisión.',
}
const metrics = [
  ['eligible_reservations_without_contract', 'Elegibles sin contrato'],
  ['reservations_pending_settlement', 'Pendientes de liquidación'],
  ['contracts_pending_generation', 'Pendientes de generación'],
  ['documents_available', 'Documentos disponibles'],
  ['contracts_pending_signature', 'Pendientes de firma'],
  ['contracts_signed', 'Firmados'],
  ['contracts_cancelled', 'Cancelados'],
  ['contracts_with_errors', 'Incidencias'],
  ['templates_pending_approval', 'Plantillas por aprobar'],
  ['signed_documents_available', 'Documentos firmados disponibles'],
  ['contracts_total', 'Contratos registrados'],
]
const primaryMetricKeys = new Set([
  'eligible_reservations_without_contract',
  'contracts_pending_signature',
  'contracts_signed',
  'reservations_pending_settlement',
  'documents_available',
  'contracts_with_errors',
])
const primaryMetrics = metrics.filter(([key]) => primaryMetricKeys.has(key))
const complementaryMetrics = metrics.filter(([key]) => !primaryMetricKeys.has(key))
const tabs = [
  { id: 'contracts', label: 'Contratos', icon: '▤' },
  { id: 'templates', label: 'Plantillas y versiones', icon: '▧' },
  { id: 'terms', label: 'Términos y aceptación', icon: '✓' },
  { id: 'audit', label: 'Auditoría', icon: '◷' },
  { id: 'approvals', label: 'Aprobaciones pendientes', icon: '✓' },
  { id: 'representative', label: 'Contratos por firmar', icon: '✎' },
]
const form = reactive({ version: '', legalName: '', identification: '', contact: '', design: 'default', representativeUserId: '', representativeAuthorityConfirmed: false, representativeAuthorityReference: '', signatureOrder: 'representative_first' })
const representativeCandidates = ref([])
const representativeCandidatesLoading = ref(false)
const representativeCandidatesError = ref('')
const representativeVerificationSendingId = ref(null)
const representativeVerificationMessage = ref('')
const representativeVerificationError = ref('')
const selectedRepresentativeCandidate = computed(() => representativeCandidates.value.find(
  (candidate) => String(candidate.id) === String(form.representativeUserId),
) || null)
const sections = ref([{ title: '', body: '' }])
const termsVersions = ref([])
const termsLoading = ref(false)
const termsError = ref('')
const termsForm = reactive({ version: '', content: '' })
const termsApprovalReference = ref('')
const activeTab = ref('contracts')
const summary = ref(null)
const summaryError = ref('')
const summaryLoading = ref(false)
const summaryLoadedAt = ref(null)
const automationPolicy = ref(null)
const automationPolicyLoading = ref(false)
const automationPolicySaving = ref(false)
const automationPolicyError = ref('')
const automationPolicyReason = ref('')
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
const testBookings = ref(null)
const testBookingsLoading = ref(false)
const testBookingsError = ref('')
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
const rejectionReason = ref('')
const cloneVersion = ref('')
const cloneAuthorityConfirmed = ref(false)
const testAuthorizationBookingId = ref('')
const testAuthorizationReason = ref('')
const testAuthorizationExpiresAt = ref(defaultTestAuthorizationExpiry())
const testAuthorizationRevokeReason = ref('')
const selectedTestAuthorization = ref(null)
const testAuthorizationLoading = ref(false)
const testAuthorizationError = ref('')
const testAuthorizationNotice = ref('')
const preview = ref(null)
const downloadBusy = ref('')
const objectUrls = new Set()

function defaultTestAuthorizationExpiry() {
  const value = new Date(Date.now() + 24 * 60 * 60 * 1000)
  value.setMinutes(value.getMinutes() - value.getTimezoneOffset())
  return value.toISOString().slice(0, 16)
}
const refreshVersion = ref(0)
const selectedAuditType = computed(() => (selectedContract.value ? 'contract' : 'template'))
const selectedAuditRecord = computed(() => selectedContract.value || selectedTemplate.value)
const eventPages = computed(() => events.value?.last_page || 1)
const activeTestTemplate = computed(() => {
  const current = automationPolicy.value?.test?.template
  if (current) return current.available ? { ...current, mode_compatibility: { test: { template_available: true } } } : null
  return templates.value?.data?.find((item) => item.mode_compatibility?.test?.template_available === true) || null
})
const activeLiveTemplate = computed(() => {
  const current = automationPolicy.value?.live?.template
  if (current) return current.available ? { ...current, mode_compatibility: { live: { template_available: true } } } : null
  return templates.value?.data?.find((item) => item.mode_compatibility?.live?.template_available === true) || null
})
const docusignTemplateContext = computed(() => templates.value?.data?.find((item) =>
  item.mode_compatibility?.test?.template_available === true || item.mode_compatibility?.live?.template_available === true,
) || templates.value?.data?.[0] || null)
const docusignProfiles = computed(() => docusignTemplateContext.value?.docusign_profiles || {})
const activeTerms = computed(() => termsVersions.value.find((item) => item.status === 'active') || null)
const docusignTestStatus = computed(() => {
  const profile = docusignProfiles.value.test
  if (!profile) return 'Sin diagnóstico en la respuesta de Laravel.'
  if (!profile.enabled) return 'Deshabilitado; no puede iniciar envelopes.'
  if (!profile.credentials_complete) return `Credenciales incompletas: ${(profile.missing || []).join(', ') || 'revisar configuración'}.`
  if (!profile.environment_compatible) return 'El host configurado no corresponde al ambiente TEST.'
  if (!profile.webhook_configured) return 'Falta el secreto HMAC del webhook TEST.'
  return 'Configuración compatible; conectividad no comprobada.'
})
const docusignLiveStatus = computed(() => {
  const profile = docusignProfiles.value.live
  if (!profile) return 'Sin diagnóstico en la respuesta de Laravel.'
  if (!profile.enabled) return 'Deshabilitado; no puede iniciar envelopes.'
  if (!profile.credentials_complete) return `Credenciales incompletas: ${(profile.missing || []).join(', ') || 'revisar configuración'}.`
  if (!profile.environment_compatible) return 'El host configurado no corresponde al ambiente LIVE.'
  if (!profile.webhook_configured) return 'Falta el secreto HMAC del webhook LIVE.'
  return 'Configuración compatible; conectividad no comprobada.'
})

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

function signerSummary(signers) {
  if (!Array.isArray(signers) || signers.length === 0) return 'Firmas sin iniciar'
  return signers.map((signer) => {
    const role = signer.role === 'representative' ? 'Representante' : signer.role === 'client' ? 'Cliente' : 'Firmante'
    return `${role}: ${displayState(signer.status)}`
  }).join(' · ')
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

function testContractPermissionError(failure, permission) {
  if (Number(failure?.status) === 403) {
    return `Laravel exige el permiso ${permission} para esta acción. Un administrador distinto con capacidad de asignación puede otorgarlo desde Administradores y permisos.`
  }
  return emptyLegContractError(failure)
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
    summaryLoadedAt.value = new Date()
  } catch (failure) {
    if (!signal?.aborted) summaryError.value = emptyLegContractError(failure)
  } finally {
    if (!signal?.aborted) summaryLoading.value = false
  }
}

async function loadAutomationPolicy(signal) {
  automationPolicyLoading.value = true
  automationPolicyError.value = ''
  try {
    automationPolicy.value = unwrap(await emptyLegContractsApi.automationPolicy(signal), 'automation_policy')
  } catch (failure) {
    if (!signal?.aborted) automationPolicyError.value = emptyLegContractError(failure)
  } finally {
    if (!signal?.aborted) automationPolicyLoading.value = false
  }
}

async function saveAutomationPolicy() {
  if (automationPolicySaving.value || automationPolicyReason.value.trim().length < 10) return
  automationPolicySaving.value = true
  automationPolicyError.value = ''
  try {
    automationPolicy.value = unwrap(await emptyLegContractsApi.updateAutomationPolicy({
      test: Boolean(automationPolicy.value?.test?.requested),
      live: Boolean(automationPolicy.value?.live?.requested),
      reason: automationPolicyReason.value.trim(),
    }), 'automation_policy')
    automationPolicyReason.value = ''
    notice.value = 'La política de generación contractual fue actualizada y auditada por Laravel.'
  } catch (failure) {
    automationPolicyError.value = emptyLegContractError(failure)
  } finally {
    automationPolicySaving.value = false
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

async function loadRepresentativeCandidates(signal) {
  representativeCandidatesLoading.value = true
  representativeCandidatesError.value = ''
  try {
    const candidates = unwrap(
      await emptyLegContractsApi.representativeCandidates(signal),
      'representative_candidates',
    )
    if (!Array.isArray(candidates)) throw new Error('Laravel devolvió candidatos de firma inválidos.')
    representativeCandidates.value = candidates
  } catch (failure) {
    if (!signal?.aborted) representativeCandidatesError.value = emptyLegContractError(failure)
  } finally {
    if (!signal?.aborted) representativeCandidatesLoading.value = false
  }
}

async function sendRepresentativeVerification(candidate) {
  if (!candidate?.id || candidate.role !== 'admin' || candidate.account_status !== 'active' || candidate.email_verified) return
  representativeVerificationSendingId.value = candidate.id
  representativeVerificationMessage.value = ''
  representativeVerificationError.value = ''
  try {
    const response = await emptyLegContractsApi.sendRepresentativeVerification(candidate.id)
    representativeVerificationMessage.value = response?.message || 'Se envió el enlace al correo registrado.'
  } catch (failure) {
    representativeVerificationError.value = emptyLegContractError(failure)
  } finally {
    representativeVerificationSendingId.value = null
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

async function loadTestBookings(signal) {
  testBookingsLoading.value = true
  testBookingsError.value = ''
  try {
    const result = unwrap(await emptyLegContractsApi.testBookings({ per_page: 20 }, signal), 'test_bookings')
    if (!Array.isArray(result.data)) throw new Error('Laravel devolvió una lista de reservas TEST inválida.')
    testBookings.value = result
  } catch (failure) {
    if (!signal?.aborted) testBookingsError.value = testContractPermissionError(failure, 'empty_legs.test_contracts.read')
  } finally {
    if (!signal?.aborted) testBookingsLoading.value = false
  }
}

async function loadRepresentativeQueue() {
  contractsLoading.value = true
  contractsError.value = ''
  try {
    const result = unwrap(await emptyLegContractsApi.contracts({ representative_pending: true, per_page: 12, page: contractFilters.page }), 'contracts')
    if (!Array.isArray(result.data)) throw new Error('Laravel devolvió una cola de firmas inválida.')
    contracts.value = result
  } catch (failure) {
    contractsError.value = emptyLegContractError(failure)
  } finally {
    contractsLoading.value = false
  }
}

async function signAsRepresentative(contract) {
  if (contract?.admin_actions?.sign_as_representative !== true || busy.value) return
  busy.value = `representative-signature-${contract.id}`
  error.value = ''
  try {
    const result = unwrap(await emptyLegContractsApi.representativeSignature(contract.id), 'signature')
    if (!result?.signing_url) throw new Error('Laravel no devolvió un enlace de firma autorizado.')
    window.location.assign(result.signing_url)
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    busy.value = ''
  }
}

async function refreshAll() {
  await Promise.all([loadSummary(), loadAutomationPolicy(), loadTemplates(), loadContracts(), loadTestBookings(), loadTerms(), loadRepresentativeCandidates()])
}

async function loadTerms() {
  termsLoading.value = true
  termsError.value = ''
  try {
    const result = unwrap(await emptyLegContractsApi.terms(), 'terms_versions')
    if (!Array.isArray(result)) throw new Error('Laravel devolvió una lista de términos inválida.')
    termsVersions.value = result
  } catch (failure) {
    termsError.value = emptyLegContractError(failure)
  } finally {
    termsLoading.value = false
  }
}

async function createTermsDraft() {
  if (!termsForm.version.trim() || termsForm.content.trim().length < 100 || busy.value) return
  busy.value = 'terms-create'
  error.value = notice.value = ''
  try {
    await emptyLegContractsApi.createTermsDraft({ version: termsForm.version.trim(), content: termsForm.content })
    termsForm.version = ''
    termsForm.content = ''
    notice.value = 'Borrador guardado. No está activo ni se puede aceptar como vigente.'
    await loadTerms()
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    busy.value = ''
  }
}

async function transitionTerms(action, item) {
  if (!item?.id || busy.value) return
  if (action === 'approve' && termsApprovalReference.value.trim().length < 8) {
    error.value = 'La referencia de aprobación debe tener al menos 8 caracteres.'
    return
  }
  busy.value = `terms-${action}-${item.id}`
  error.value = notice.value = ''
  try {
    if (action === 'submit') await emptyLegContractsApi.submitTerms(item.id)
    if (action === 'approve') await emptyLegContractsApi.approveTerms(item.id, termsApprovalReference.value.trim())
    if (action === 'activate') await emptyLegContractsApi.activateTerms(item.id)
    if (action === 'retire') await emptyLegContractsApi.retireTerms(item.id)
    notice.value = `La versión ${item.version} se actualizó en Laravel.`
    await loadTerms()
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    busy.value = ''
  }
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
  rejectionReason.value = ''
  cloneAuthorityConfirmed.value = false
  await loadTemplate(template.id)
}

function validId(id) {
  const value = String(id || '')
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value))
}

function selectTestBooking(booking) {
  testAuthorizationBookingId.value = String(booking?.id || '')
  if (testAuthorizationBookingId.value) loadTestContractAuthorization()
}

function representativeCandidateReady(candidate) {
  return candidate?.role === 'admin'
    && candidate?.account_status === 'active'
    && candidate?.email_verified === true
}

function candidateAccountLabel(candidate) {
  const labels = { active: 'activa', blocked: 'bloqueada', inactive: 'inactiva', suspended: 'suspendida' }
  const status = labels[candidate?.account_status] || displayState(candidate?.account_status || 'unknown')
  return `Cuenta ${status} · correo ${candidate?.email_verified ? 'verificado' : 'sin verificar'}`
}

function changePage(kind, delta) {
  const paginator = kind === 'templates' ? templates.value : contracts.value
  const filters = kind === 'templates' ? templateFilters : contractFilters
  const next = filters.page + delta
  if (next < 1 || next > (paginator?.last_page || 1)) return
  filters.page = next
  if (kind === 'templates') loadTemplates()
  else if (kind === 'representative') loadRepresentativeQueue()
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

function clearContractFilters() {
  Object.assign(contractFilters, {
    folio: '',
    status: '',
    signature_status: '',
    financial_status: '',
    page: 1,
  })
  loadContracts()
}

function metricValue(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value.toLocaleString('es-MX') : 'No confirmado'
}

function metricIcon(key) {
  const icons = {
    eligible_reservations_without_contract: '▤',
    contracts_pending_signature: '✎',
    contracts_signed: '✓',
    reservations_pending_settlement: '$',
    documents_available: '▧',
    contracts_with_errors: '!',
    contracts_pending_generation: '◷',
    contracts_cancelled: '×',
    templates_pending_approval: '⌕',
    signed_documents_available: '✓',
    contracts_total: '▦',
  }
  return icons[key] || '•'
}

function createDraft() {
  const representativeUserId = String(form.representativeUserId ?? '').trim()
  if (form.design === 'sky_group_llc_executive'
    && (!validId(representativeUserId)
      || !form.representativeAuthorityConfirmed
      || form.representativeAuthorityReference.trim().length < 8)) return
  const payload = {
    version: form.version.trim(),
    design: form.design,
    company_snapshot: {
      legal_name: form.legalName.trim(),
      identification: form.identification.trim(),
      contact: form.contact.trim(),
      ...(form.design === 'sky_group_llc_executive' && representativeUserId
        ? { authorized_representative_user_id: Number(representativeUserId) }
        : {}),
      ...(form.design === 'sky_group_llc_executive' ? { signature_order: form.signatureOrder } : {}),
      ...(form.design === 'sky_group_llc_executive' ? {
        authorized_representative_authority_confirmed: form.representativeAuthorityConfirmed,
        authorized_representative_authority_reference: form.representativeAuthorityReference.trim(),
      } : {}),
    },
    legal_sections: sections.value.map(({ title, body }) => ({
      title: title.trim(),
      body: body.trim(),
    })),
  }
  return runTemplateAction('create', () => emptyLegContractsApi.createDraft(payload), 'Se creó el borrador.')
}

async function previewTemplate(download = false) {
  const template = selectedTemplate.value
  if (!template?.is_sky_group_draft || !['draft', 'pending_approval'].includes(template.status) || busy.value) return
  busy.value = download ? 'download-template' : 'preview-template'
  error.value = ''
  try {
    const result = await emptyLegContractsApi.previewTemplate(template.id)
    if (!(result?.blob instanceof Blob) || result.blob.type !== 'application/pdf')
      throw new Error('Laravel no devolvió un PDF válido.')
    if (download) {
      const url = rememberObjectUrl(result.blob)
      const anchor = documentCreateAnchor()
      anchor.href = url
      anchor.download = result.fileName || `sky-group-borrador-${template.version}.pdf`
      anchor.click()
      window.setTimeout(() => revokeObjectUrl(url), 60_000)
    } else {
      if (preview.value?.url) revokeObjectUrl(preview.value.url)
      preview.value = { url: rememberObjectUrl(result.blob), name: `Plantilla revisión · ${template.version}` }
    }
  } catch (failure) {
    error.value = emptyLegContractError(failure)
  } finally {
    busy.value = ''
  }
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
    if (action === 'create' || action === 'clone') activeTab.value = 'templates'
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

async function loadTestContractAuthorization() {
  const bookingId = String(testAuthorizationBookingId.value).trim()
  if (!validId(bookingId) || testAuthorizationLoading.value) return
  testAuthorizationLoading.value = true
  testAuthorizationError.value = ''
  testAuthorizationNotice.value = ''
  try {
    const response = await emptyLegContractsApi.testContractAuthorization(bookingId)
    selectedTestAuthorization.value = response?.authorization || null
  } catch (failure) {
    selectedTestAuthorization.value = null
    testAuthorizationError.value = testContractPermissionError(failure, 'empty_legs.test_contracts.read')
  } finally {
    testAuthorizationLoading.value = false
  }
}

async function authorizeTestContract() {
  const bookingId = String(testAuthorizationBookingId.value).trim()
  const reason = testAuthorizationReason.value.trim()
  if (!validId(bookingId) || reason.length < 10 || testAuthorizationLoading.value) return
  if (!window.confirm('¿Autorizar esta reservación sintética únicamente para contratos Empty Legs en DocuSign DEMO hasta el vencimiento indicado?')) return
  testAuthorizationLoading.value = true
  testAuthorizationError.value = ''
  testAuthorizationNotice.value = ''
  try {
    const response = await emptyLegContractsApi.authorizeTestContract(bookingId, {
      reason,
      expires_at: new Date(testAuthorizationExpiresAt.value).toISOString(),
    })
    selectedTestAuthorization.value = response?.authorization || null
    testAuthorizationNotice.value = 'Laravel registró la autorización contractual TEST. Esto no crea un contrato ni un envelope.'
    await loadTestBookings()
  } catch (failure) {
    testAuthorizationError.value = testContractPermissionError(failure, 'empty_legs.test_contracts.authorize')
  } finally {
    testAuthorizationLoading.value = false
  }
}

async function revokeTestContractAuthorization() {
  const bookingId = String(testAuthorizationBookingId.value).trim()
  const row = selectedTestAuthorization.value
  const reason = testAuthorizationRevokeReason.value.trim()
  if (!validId(bookingId) || !row?.id || row.status !== 'active' || reason.length < 10 || testAuthorizationLoading.value) return
  if (!window.confirm('¿Revocar la autorización para nuevos contratos y envelopes de esta reservación TEST?')) return
  testAuthorizationLoading.value = true
  testAuthorizationError.value = ''
  testAuthorizationNotice.value = ''
  try {
    const response = await emptyLegContractsApi.revokeTestContract(bookingId, row.id, reason)
    selectedTestAuthorization.value = response?.authorization || null
    testAuthorizationNotice.value = 'Laravel registró la revocación. Los documentos históricos permanecen intactos.'
    await loadTestBookings()
  } catch (failure) {
    testAuthorizationError.value = testContractPermissionError(failure, 'empty_legs.test_contracts.revoke')
  } finally {
    testAuthorizationLoading.value = false
  }
}

function cloneSelectedTemplate() {
  const template = selectedTemplate.value
  const version = cloneVersion.value.trim()
  if (!template?.actions?.view_content || !template.is_sky_group_draft || !cloneAuthorityConfirmed.value || busy.value) return
  if (!/^[A-Za-z0-9._-]{1,80}$/.test(version)) return
  if (!window.confirm(`¿Crear el borrador ${version} copiando el contenido de ${template.version}? La versión original permanecerá intacta y los hashes se calcularán de nuevo.`)) return
  const action = runTemplateAction(
    'clone',
    () => emptyLegContractsApi.cloneDraft(template.id, version, true),
    `Se creó el borrador ${version} con hashes nuevos.`,
  )
  cloneAuthorityConfirmed.value = false
  return action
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
  if (!template?.actions?.activation_scopes?.[activationScope.value]) return
  if (!window.confirm('¿Confirmas activar esta versión para contratos nuevos en el ambiente seleccionado?')) return
  return runTemplateAction(
    'activate',
    () => emptyLegContractsApi.activate(template.id, activationScope.value),
    'Laravel confirmó la activación.',
  )
}

const activationScope = ref('test')

function rejectTemplate() {
  const template = selectedTemplate.value
  const reason = rejectionReason.value.trim()
  if (!template?.actions?.reject || reason.length < 10 || busy.value) return
  if (!window.confirm('¿Confirmas rechazar esta versión? Quedará inmutable y será necesario crear un borrador corregido.')) return
  runTemplateAction('reject', () => emptyLegContractsApi.reject(template.id, reason), 'La versión fue rechazada y registrada en la auditoría.')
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

watch(activeTab, async (tab, previousTab) => {
  if (tab === 'audit' && selectedAuditRecord.value) await loadEvents(1)
  if (tab === 'terms') await loadTerms()
  if (tab === 'approvals') {
    templateFilters.status = 'pending_approval'
    templateFilters.page = 1
    await loadTemplates()
  }
  if (tab === 'templates' && previousTab === 'approvals') {
    templateFilters.status = ''
    templateFilters.page = 1
    await loadTemplates()
  }
  if (tab === 'representative') await loadRepresentativeQueue()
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
          <span aria-current="page">Gestión contractual</span>
        </nav>
        <p class="ael-contract-eyebrow">EMPTY LEGS · ADMINISTRACIÓN</p>
        <h1>Gestión contractual</h1>
        <p>Contratos, versiones legales y actividad reportada por Laravel.</p>
      </div>
      <div class="ael-contract-refresh">
        <button class="ael-button" type="button" :disabled="busy.length > 0 || summaryLoading" @click="refreshVersion++">
          <span aria-hidden="true">↻</span> {{ summaryLoading ? 'Actualizando…' : 'Actualizar' }}
        </button>
        <span v-if="summaryLoading" class="ael-contract-muted" role="status">Consultando datos de Laravel…</span>
        <span v-else-if="summaryLoadedAt" class="ael-contract-muted">Resumen consultado {{ displayDate(summaryLoadedAt.toISOString()) }}</span>
      </div>
    </header>

    <section class="ael-contract-metrics" aria-label="Resumen contractual" :aria-busy="summaryLoading">
      <p v-if="summaryLoading && !summary" class="ael-contract-state" role="status">Consultando métricas en Laravel…</p>
      <p v-else-if="summaryError" class="ael-contract-state is-error" role="alert">{{ summaryError }}</p>
      <template v-else-if="summary">
        <h2 class="ael-contract-subheading">Indicadores principales</h2>
        <div class="ael-contract-metric-grid is-primary">
          <article v-for="[key, label] in primaryMetrics" :key="key" class="ael-contract-metric" :data-metric="key">
            <span class="ael-contract-metric-icon" aria-hidden="true">{{ metricIcon(key) }}</span>
            <span class="ael-contract-metric-label">{{ label }}</span>
            <strong>{{ summary[key] === undefined || summary[key] === null ? 'No confirmado' : metricValue(summary[key]) }}</strong>
          </article>
        </div>
        <details class="ael-contract-complementary">
          <summary>Indicadores complementarios</summary>
          <div class="ael-contract-metric-grid is-secondary">
            <article v-for="[key, label] in complementaryMetrics" :key="key" class="ael-contract-metric" :data-metric="key">
              <span class="ael-contract-metric-icon" aria-hidden="true">{{ metricIcon(key) }}</span>
              <span class="ael-contract-metric-label">{{ label }}</span>
              <strong>{{ summary[key] === undefined || summary[key] === null ? 'No confirmado' : metricValue(summary[key]) }}</strong>
            </article>
          </div>
        </details>
        <details v-if="Object.keys(summary.templates_by_status || {}).length" class="ael-contract-template-counts">
          <summary>Plantillas por estado</summary>
          <span v-for="(total, status) in summary.templates_by_status" :key="status">{{ displayState(status) }}: {{ total }}</span>
        </details>
      </template>
      <p v-else class="ael-contract-state" role="status">No hay métricas confirmadas por Laravel.</p>
    </section>

    <nav class="ael-contract-tabs" aria-label="Secciones contractuales">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="ael-contract-tab"
        :class="{ 'ael-contract-tab-active': activeTab === tab.id }"
        type="button"
        :aria-current="activeTab === tab.id ? 'page' : undefined"
        @click="activeTab = tab.id"
      ><span aria-hidden="true" class="ael-contract-tab-icon">{{ tab.icon }}</span>{{ tab.label }}<small v-if="tab.id === 'approvals' && summary?.templates_by_status" class="ael-contract-tab-count">{{ summary.templates_by_status.pending_approval || 0 }}</small><small v-else-if="tab.id === 'templates' && summary?.templates_by_status" class="ael-contract-tab-count">{{ summary.templates_by_status.approved || 0 }} aprobadas · {{ summary.templates_by_status.rejected || 0 }} rechazadas</small></button>
    </nav>

    <section class="ael-contract-diagnostics" aria-labelledby="ael-contract-diagnostics-title">
      <div class="ael-contract-diagnostics-heading">
        <div><p class="ael-contract-eyebrow">ESTADO REPORTADO</p><h2 id="ael-contract-diagnostics-title">Configuración contractual</h2></div>
        <span class="ael-contract-state-chip">Datos de Laravel</span>
      </div>
      <div class="ael-contract-diagnostic-grid">
        <article><span>Plantilla activa TEST</span><strong>{{ activeTestTemplate ? `v${activeTestTemplate.version}` : 'No confirmada' }}</strong><small>{{ activeTestTemplate?.mode_compatibility?.test?.template_available ? 'Aprobada, íntegra y activa según Laravel' : 'No hay plantilla TEST disponible según Laravel' }}</small></article>
        <article><span>Plantilla activa LIVE</span><strong>{{ activeLiveTemplate ? `v${activeLiveTemplate.version}` : 'No confirmada' }}</strong><small>{{ activeLiveTemplate?.mode_compatibility?.live?.template_available ? 'Aprobada, íntegra y activa según Laravel' : 'No hay plantilla LIVE disponible según Laravel' }}</small></article>
        <article><span>Términos activos</span><strong>{{ activeTerms?.version || 'No confirmados' }}</strong><small>{{ activeTerms ? `Activados ${displayDate(activeTerms.activated_at)}` : 'La lista actual no reporta una versión activa' }}</small></article>
        <article><span>DocuSign Empty Legs TEST</span><strong>{{ docusignProfiles.test?.available ? 'Configurado' : docusignProfiles.test?.enabled ? 'Bloqueado' : 'Deshabilitado' }}</strong><small>{{ docusignTestStatus }} · conectividad: {{ docusignProfiles.test?.connectivity || 'no comprobada' }}</small></article>
        <article><span>DocuSign Empty Legs LIVE</span><strong>{{ docusignProfiles.live?.available ? 'Configurado' : docusignProfiles.live?.enabled ? 'Bloqueado' : 'Deshabilitado' }}</strong><small>{{ docusignLiveStatus }} · conectividad: {{ docusignProfiles.live?.connectivity || 'no comprobada' }}</small></article>
      </div>
      <section class="ael-contract-automation" aria-label="Automatización contractual">
        <h3>Generación automática después del anticipo</h3>
        <p>Laravel vuelve a validar pago, elegibilidad, plantilla, integridad y ambiente antes de crear cada PDF. La firma y la liquidación conservan sus controles separados.</p>
        <p v-if="automationPolicyLoading" role="status">Consultando política efectiva…</p>
        <p v-else-if="automationPolicyError" class="ael-error" role="alert">{{ automationPolicyError }}</p>
        <template v-else-if="automationPolicy">
          <label class="ael-contract-policy-toggle">
            <input v-model="automationPolicy.test.requested" type="checkbox" :disabled="automationPolicySaving || (!automationPolicy.test.requested && (automationPolicy.test.demo_identity.verified !== true || automationPolicy.test.environment !== 'demo'))" />
            <span>Generación automática TEST</span>
            <strong>{{ automationPolicy.test.enabled ? 'Activa' : automationPolicy.test.requested ? 'Solicitada; bloqueada' : 'Inactiva' }}</strong>
          </label>
          <small>DEMO: {{ automationPolicy.test.demo_identity.verified ? 'identidad verificada' : 'identidad no verificada; generación bloqueada' }} · ambiente {{ automationPolicy.test.environment }}</small>
          <label class="ael-contract-policy-toggle is-locked">
            <input v-model="automationPolicy.live.requested" type="checkbox" :disabled="automationPolicySaving || (!automationPolicy.live.requested && (automationPolicy.live.deployment_gate !== true || automationPolicy.live.environment !== 'live'))" />
            <span>Generación automática LIVE</span>
            <strong>{{ automationPolicy.live.enabled ? 'Activa' : automationPolicy.live.requested ? 'Solicitada; bloqueada' : 'Bloqueada' }}</strong>
          </label>
          <small>LIVE requiere la compuerta de despliegue explícita y una decisión administrativa auditada. La compuerta está {{ automationPolicy.live.deployment_gate ? 'disponible' : 'cerrada' }}.</small>
          <label>Motivo de auditoría<input v-model.trim="automationPolicyReason" minlength="10" maxlength="500" /></label>
          <button class="ael-button ael-primary" type="button" :disabled="automationPolicySaving || automationPolicyReason.trim().length < 10 || (automationPolicy.test.enabled && (automationPolicy.test.demo_identity.verified !== true || automationPolicy.test.environment !== 'demo')) || (automationPolicy.live.enabled && (automationPolicy.live.deployment_gate !== true || automationPolicy.live.environment !== 'live'))" @click="saveAutomationPolicy">{{ automationPolicySaving ? 'Guardando…' : 'Guardar política' }}</button>
        </template>
      </section>
      <p class="ael-contract-api-limit">El diagnóstico reporta habilitación, completitud, ambiente y secreto HMAC sin mostrar credenciales. La conectividad permanece como no comprobada hasta una autenticación de prueba autorizada.</p>
    </section>

    <p v-if="error" class="ael-error" role="alert">{{ error }}</p>
    <p v-if="notice" class="ael-contract-notice" role="status">{{ notice }}</p>

    <section v-if="activeTab === 'contracts' || activeTab === 'representative'" class="ael-contract-layout" :aria-label="activeTab === 'representative' ? 'Contratos por firmar' : 'Contratos'">
      <div class="ael-contract-main">
        <section v-if="activeTab === 'contracts'" class="ael-panel" aria-label="Reservaciones sintéticas para contrato TEST">
          <h2>Reservaciones sintéticas TEST</h2>
          <p>Datos de Laravel. Selecciona una reserva para consultar su autorización. La lista no incluye nombres de pasajeros.</p>
          <p v-if="testBookingsLoading" role="status">Cargando reservaciones TEST…</p>
          <p v-if="testBookingsError" class="ael-error" role="alert">{{ testBookingsError }}</p>
          <div v-if="testBookings?.data?.length" class="ael-contract-table-wrap">
            <table class="ael-contract-table">
              <thead><tr><th>Reserva</th><th>Vuelo</th><th>Estado / contrato</th><th>Importes TEST</th><th>Acción</th></tr></thead>
              <tbody><tr v-for="booking in testBookings.data" :key="booking.id">
                <td><strong>{{ booking.folio }}</strong><small>{{ booking.operator || 'Operador pendiente' }}</small></td>
                <td>{{ booking.route?.origin?.city || booking.route?.origin?.code || '—' }} → {{ booking.route?.destination?.city || booking.route?.destination?.code || '—' }}<small>{{ displayDate(booking.departure_at) }} · {{ booking.aircraft || 'Aeronave pendiente' }}</small></td>
                <td>{{ booking.eligible ? 'Elegible según Laravel' : 'Bloqueada según Laravel' }}<small>{{ displayState(booking.status) }} · {{ displayFinancial(booking.financial_status) }} · Contrato: {{ displayState(booking.contract_status) }} · PDF: {{ booking.document_available ? 'disponible' : displayState(booking.generation_status) }} · Firma: {{ displayState(booking.signature_status) }} · {{ signerSummary(booking.signature_signers) }}<template v-if="booking.template_version"> · Plantilla {{ booking.template_version }}</template><template v-if="booking.reasons?.length"> · {{ booking.reasons.map(displayReason).join(' ') }}</template></small></td>
                <td>{{ booking.currency }} · {{ (booking.total_minor / 100).toLocaleString('es-MX', { minimumFractionDigits: 2 }) }}<small>Pagado {{ (booking.paid_minor / 100).toLocaleString('es-MX', { minimumFractionDigits: 2 }) }} · saldo {{ (booking.balance_minor / 100).toLocaleString('es-MX', { minimumFractionDigits: 2 }) }}</small></td>
                <td><button class="ael-button" type="button" @click="selectTestBooking(booking)">{{ testAuthorizationBookingId === String(booking.id) ? 'Seleccionada' : 'Seleccionar' }}</button></td>
              </tr></tbody>
            </table>
          </div>
          <p v-else-if="!testBookingsLoading && !testBookingsError" class="ael-contract-muted">Laravel no reporta reservaciones sintéticas.</p>
        </section>
        <section v-if="activeTab === 'contracts'" class="ael-panel ael-contract-test-authorization" aria-label="Autorización contractual TEST">
          <h2>Firma DocuSign DEMO para una reservación TEST</h2>
          <p>Laravel autoriza solo una reservación sintética en la base DEMO verificada, con plantilla TEST activa y perfil DocuSign TEST listo. No crea contratos, envelopes ni pagos.</p>
          <form class="ael-contract-test-auth-form" @submit.prevent="loadTestContractAuthorization">
            <label>ID de reservación TEST<input v-model.trim="testAuthorizationBookingId" inputmode="numeric" pattern="[1-9][0-9]*" required /></label>
            <button class="ael-button" type="submit" :disabled="testAuthorizationLoading || !testAuthorizationBookingId">Consultar autorización</button>
          </form>
          <p v-if="selectedTestAuthorization" class="ael-contract-muted">Estado: {{ displayState(selectedTestAuthorization.status) }} · vence: {{ displayDate(selectedTestAuthorization.expires_at) }} · motivo: {{ selectedTestAuthorization.reason }}</p>
          <form class="ael-contract-test-auth-form" @submit.prevent="authorizeTestContract">
            <label>Motivo de la prueba<input v-model.trim="testAuthorizationReason" minlength="10" maxlength="500" required /></label>
            <label>Vence<input v-model="testAuthorizationExpiresAt" type="datetime-local" required /></label>
            <button class="ael-button ael-primary" type="submit" :disabled="testAuthorizationLoading || testAuthorizationReason.trim().length < 10">Autorizar solo en TEST</button>
          </form>
          <form v-if="selectedTestAuthorization?.status === 'active'" class="ael-contract-test-auth-form" @submit.prevent="revokeTestContractAuthorization">
            <label>Motivo de revocación<input v-model.trim="testAuthorizationRevokeReason" minlength="10" maxlength="500" required /></label>
            <button class="ael-button" type="submit" :disabled="testAuthorizationLoading || testAuthorizationRevokeReason.trim().length < 10">Revocar autorización TEST</button>
          </form>
          <p v-if="testAuthorizationLoading" role="status">Consultando o guardando autorización en Laravel…</p>
          <p v-if="testAuthorizationError" class="ael-error" role="alert">{{ testAuthorizationError }}</p>
          <p v-if="testAuthorizationNotice" class="ael-contract-notice" role="status">{{ testAuthorizationNotice }}</p>
        </section>
        <section class="ael-panel">
          <div class="ael-contract-section-heading">
            <div><h2>{{ activeTab === 'representative' ? 'Contratos por firmar' : 'Contratos' }}</h2><p>{{ activeTab === 'representative' ? 'Cola paginada desde Laravel para contratos con firma del representante pendiente.' : 'Consulta contratos existentes; las reservaciones sin contrato se cuentan en el resumen.' }}</p></div>
          </div>
          <form v-if="activeTab === 'contracts'" class="ael-contract-filters" @submit.prevent="searchContracts">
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
            <div class="ael-contract-filter-actions">
              <button class="ael-button ael-primary" type="submit" :disabled="contractsLoading">Aplicar filtros</button>
              <button class="ael-button" type="button" :disabled="contractsLoading" @click="clearContractFilters">Limpiar</button>
            </div>
          </form>
          <p v-if="contractsLoading" class="ael-contract-muted" role="status">Cargando contratos…</p>
          <p v-else-if="contractsError" class="ael-contract-state is-error" role="alert">{{ contractsError }}</p>
          <p v-else-if="!contracts?.data?.length" class="ael-contract-state" role="status">No hay contratos que coincidan con los filtros aplicados.</p>
          <div v-else class="ael-contract-table-scroll" role="region" aria-label="Contratos Empty Legs" tabindex="0">
            <table class="ael-contract-table">
              <thead><tr><th scope="col">Folio / ruta</th><th scope="col">Reservación</th><th scope="col">Cliente autorizado</th><th scope="col">Empresa proveedora</th><th scope="col">Versión · aeronave · pasajeros · importe</th><th scope="col">Estado contractual</th><th scope="col">Firma</th><th scope="col">Ámbito</th><th scope="col">Actualización</th><th scope="col">Acciones</th></tr></thead>
              <tbody>
                <tr v-for="item in contracts.data" :key="item.id" :class="{ 'is-selected': selectedContract?.id === item.id }">
                  <td data-label="Folio / ruta"><strong>{{ item.folio || item.booking?.folio || `Contrato #${item.id}` }}</strong><small>{{ displayRoute(item) }}</small></td>
                  <td data-label="Reservación">#{{ item.booking_id }}<small>{{ item.booking?.folio || 'Folio no confirmado' }}</small></td>
                  <td data-label="Cliente autorizado">{{ item.client?.name || 'No confirmado' }}</td>
                  <td data-label="Empresa proveedora">{{ item.provider?.name || 'No confirmada' }}</td>
                  <td data-label="Versión / vuelo">{{ item.template_version || 'No confirmada' }}<small>{{ item.aircraft?.model || 'Aeronave no confirmada' }} · {{ item.booking?.passenger_count ?? '—' }} pasajeros</small><small>{{ item.booking?.currency || '' }} {{ item.booking?.total_minor != null ? (item.booking.total_minor / 100).toLocaleString('es-MX', { minimumFractionDigits: 2 }) : 'Importe no confirmado' }}</small></td>
                  <td data-label="Estado contractual"><span class="ael-contract-chip" :data-state="item.status">{{ displayState(item.status) }}</span></td>
                  <td data-label="Firma"><span class="ael-contract-chip" :data-state="item.signature_status">{{ displayState(item.signature_status) }}</span></td>
                  <td data-label="Ámbito"><span class="ael-contract-unconfirmed">No confirmado por API</span></td>
                  <td data-label="Actualización">{{ item.updated_at ? displayDate(item.updated_at) : 'No confirmada por API' }}</td>
                  <td data-label="Acciones"><button v-if="item.actions?.view" class="ael-button ael-button-compact" type="button" @click="selectContract(item)">Ver detalle</button><button v-if="activeTab === 'representative' && item.admin_actions?.sign_as_representative" class="ael-button ael-primary ael-button-compact" type="button" :disabled="busy.length > 0" @click="signAsRepresentative(item)">{{ busy === `representative-signature-${item.id}` ? 'Abriendo DocuSign…' : 'Firmar mediante DocuSign' }}</button><span v-else-if="activeTab === 'representative'" class="ael-contract-muted">La sesión actual no es el representante autorizado o la firma no está habilitada.</span><span v-else-if="!item.actions?.view" class="ael-contract-muted">Sin acción autorizada</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="contracts && contracts.last_page > 1" class="ael-contract-pager">
            <button class="ael-button" type="button" :disabled="contractsLoading || contracts.current_page <= 1" @click="changePage(activeTab === 'representative' ? 'representative' : 'contracts', -1)">Anterior</button>
            <span>Página {{ contracts.current_page }} de {{ contracts.last_page }} · {{ contracts.total }} contratos</span>
            <button class="ael-button" type="button" :disabled="contractsLoading || contracts.current_page >= contracts.last_page" @click="changePage(activeTab === 'representative' ? 'representative' : 'contracts', 1)">Siguiente</button>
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
            <div><dt>Ámbito TEST/LIVE</dt><dd>No confirmado: el API no expone este campo</dd></div>
            <div><dt>Fecha de actualización</dt><dd>{{ selectedContract.updated_at ? displayDate(selectedContract.updated_at) : 'No confirmada por API' }}</dd></div>
            <div><dt>Motivo de firma</dt><dd>{{ selectedContract.signing_reasons?.length ? selectedContract.signing_reasons.map(displayReason).join(' ') : 'No confirmado por API' }}</dd></div>
          </dl>
          <ul v-if="selectedContract.reasons?.length" class="ael-contract-reasons">
            <li v-for="reason in selectedContract.reasons" :key="reason">{{ displayReason(reason) }}</li>
          </ul>
          <section v-if="selectedContract.signature_signers?.length" class="ael-contract-template-content" aria-label="Firmantes DocuSign"><h3>Firmantes DocuSign · {{ displayState(selectedContract.signature_status) }}</h3><ul class="ael-contract-reasons"><li v-for="signer in selectedContract.signature_signers" :key="`${signer.role}-${signer.recipient_id}`">{{ signer.role === 'representative' ? 'Representante autorizado' : 'Cliente contratante' }} · {{ displayState(signer.status) }}</li></ul></section>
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

    <section v-else-if="activeTab === 'templates' || activeTab === 'approvals'" class="ael-contract-layout" :aria-label="activeTab === 'approvals' ? 'Aprobaciones pendientes' : 'Plantillas y versiones'">
      <div class="ael-contract-main">
        <section class="ael-panel">
          <div class="ael-contract-section-heading"><div><h2>{{ activeTab === 'approvals' ? 'Aprobaciones pendientes' : 'Plantillas y versiones' }}</h2><p>{{ activeTab === 'approvals' ? 'Revisa la versión exacta enviada por otro administrador, su identidad legal, representación, cláusulas e integridad.' : 'Selecciona una versión de Laravel para ver su contenido y acciones disponibles.' }}</p></div></div>
          <form class="ael-contract-filters" @submit.prevent="searchTemplates">
            <label>Versión<input v-model.trim="templateFilters.version" maxlength="80" /></label>
            <label>Estado
              <select v-model="templateFilters.status" :disabled="activeTab === 'approvals'">
                <option value="">Todos</option>
                <option v-for="(label, key) in Object.fromEntries(Object.entries(stateLabels).slice(0, 6))" :key="key" :value="key">{{ label }}</option>
              </select>
            </label>
            <button v-if="activeTab === 'templates'" class="ael-button ael-primary" type="submit" :disabled="templatesLoading">Buscar</button>
          </form>
          <p v-if="templatesLoading" class="ael-contract-muted" role="status">Cargando versiones…</p>
          <p v-else-if="templatesError" class="ael-error" role="alert">{{ templatesError }}</p>
          <p v-else-if="!templates?.data?.length" class="ael-contract-empty" role="status">No hay versiones con estos filtros.</p>
          <div v-else class="ael-contract-records">
            <article v-for="item in templates.data" :key="item.id" class="ael-contract-record" :class="{ 'is-selected': selectedTemplate?.id === item.id }">
              <div class="ael-contract-record-main"><strong>{{ item.name || 'Contrato Empty Legs' }} · v{{ item.version }}</strong><span class="ael-contract-chip" :data-state="item.status">{{ displayState(item.status) }}</span><small>Producto Empty Legs · Creada {{ displayDate(item.created_at) }} · Responsable {{ item.responsible?.created_by || 'No confirmado' }}</small><small>Disponibilidad contractual: {{ item.contractual_available === true ? 'Disponible según Laravel' : 'No disponible según Laravel' }}</small></div>
              <div class="ael-contract-record-meta"><small>Envío {{ displayDate(item.submitted_at) }}</small><small>Aprobación {{ displayDate(item.approved_at) }}</small><small>TEST {{ item.mode_compatibility?.test?.docusign_signing_available === true ? 'Firma configurada' : 'No disponible / no confirmada' }}</small><small>LIVE {{ item.mode_compatibility?.live?.docusign_signing_available === false ? 'Firma deshabilitada' : 'No confirmado' }}</small></div>
              <button v-if="item.actions?.view" class="ael-button" type="button" @click="selectTemplate(item)">Revisar</button>
            </article>
          </div>
          <div v-if="templates && templates.last_page > 1" class="ael-contract-pager">
            <button class="ael-button" type="button" :disabled="templatesLoading || templates.current_page <= 1" @click="changePage('templates', -1)">Anterior</button>
            <span>Página {{ templates.current_page }} de {{ templates.last_page }} · {{ templates.total }} versiones</span>
            <button class="ael-button" type="button" :disabled="templatesLoading || templates.current_page >= templates.last_page" @click="changePage('templates', 1)">Siguiente</button>
          </div>
        </section>

        <section v-if="activeTab === 'templates'" class="ael-panel ael-contract-create">
          <h2>Crear borrador</h2>
          <p>Usa contenido legal revisado. Crear un borrador no lo aprueba ni lo activa.</p>
          <form class="ael-contract-create-form" @submit.prevent="createDraft">
            <label>Versión<input v-model.trim="form.version" required maxlength="80" pattern="[A-Za-z0-9._-]+" autocomplete="off" /></label>
            <label>Nombre legal<input v-model.trim="form.legalName" required maxlength="200" /></label>
            <label>Identificación legal<input v-model.trim="form.identification" required maxlength="120" /></label>
            <label>Contacto legal<input v-model.trim="form.contact" required maxlength="300" /></label>
            <label>Diseño de plantilla<select v-model="form.design"><option value="default">Diseño actual</option><option value="sky_group_llc_executive">SKY GROUP LLC · ejecutivo (DRAFT)</option></select></label>
            <template v-if="form.design === 'sky_group_llc_executive'">
              <label>Representante autorizado para SKY GROUP LLC
                <select v-model="form.representativeUserId" required :disabled="representativeCandidatesLoading || Boolean(representativeCandidatesError)">
                  <option value="">Selecciona expresamente una persona</option>
                  <option v-for="candidate in representativeCandidates" :key="candidate.id" :value="String(candidate.id)" :disabled="!representativeCandidateReady(candidate)">
                    {{ candidate.name }} · {{ candidateAccountLabel(candidate) }} · {{ candidate.email_masked }}
                  </option>
                </select>
                <small v-if="representativeCandidatesLoading" role="status">Consultando cuentas administrativas…</small>
                <small v-else-if="representativeCandidatesError" role="alert">{{ representativeCandidatesError }}</small>
                <small v-else>La lista muestra estado de cuenta y verificación del correo. Las cuentas inactivas o sin correo verificado no se pueden seleccionar.</small>
              </label>
              <button class="ael-button" type="button" :disabled="representativeCandidatesLoading" @click="loadRepresentativeCandidates()">Actualizar estado de verificación</button>
              <div v-if="representativeCandidates.some((candidate) => candidate.account_status === 'active' && candidate.email_verified !== true)" class="ael-contract-verification-actions" aria-label="Reenvío de verificación de correo">
                <p>Para habilitar una cuenta activa, envía el enlace a su correo registrado. La persona debe abrirlo para completar la verificación.</p>
                <div v-for="candidate in representativeCandidates.filter((item) => item.account_status === 'active' && item.email_verified !== true)" :key="candidate.id" class="ael-contract-verification-row">
                  <span>{{ candidate.name }} · {{ candidate.email_masked }}</span>
                  <button class="ael-button" type="button" :disabled="representativeVerificationSendingId !== null" @click="sendRepresentativeVerification(candidate)">{{ representativeVerificationSendingId === candidate.id ? 'Enviando…' : 'Enviar correo de verificación' }}</button>
                </div>
                <p v-if="representativeVerificationMessage" role="status">{{ representativeVerificationMessage }} Actualiza el estado después de que la persona abra el enlace.</p>
                <p v-if="representativeVerificationError" class="ael-error" role="alert">{{ representativeVerificationError }}</p>
              </div>
              <dl v-if="selectedRepresentativeCandidate" class="ael-contract-facts" aria-label="Identidad del representante">
                <div><dt>Nombre</dt><dd>{{ selectedRepresentativeCandidate.name }}</dd></div>
                <div><dt>Parte representada</dt><dd>SKY GROUP LLC</dd></div>
                <div><dt>Cuenta</dt><dd>{{ candidateAccountLabel(selectedRepresentativeCandidate) }}</dd></div>
                <div><dt>Correo</dt><dd>{{ selectedRepresentativeCandidate.email_masked }}</dd></div>
                <div><dt>Verificación</dt><dd>{{ selectedRepresentativeCandidate.email_verified ? 'Verificado' : 'No verificado' }}</dd></div>
              </dl>
              <label>Orden de firma<select v-model="form.signatureOrder"><option value="representative_first">Representante autorizado primero y cliente después (propuesta)</option><option value="client_first">Cliente primero y representante después</option></select></label>
              <label>Referencia de facultades verificadas<input v-model.trim="form.representativeAuthorityReference" required minlength="8" maxlength="160" placeholder="Referencia de poder, acta o nombramiento" /></label>
              <label class="ael-contract-authority-check"><input v-model="form.representativeAuthorityConfirmed" type="checkbox" required /><span>Confirmo que revisé que la persona seleccionada tiene facultades para firmar por SKY GROUP LLC. Esta confirmación no aprueba ni activa la plantilla.</span></label>
            </template>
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
          <dl class="ael-contract-facts"><div><dt>Producto</dt><dd>{{ selectedTemplate.product === 'empty_legs' ? 'Empty Legs' : 'No confirmado' }}</dd></div><div><dt>Disponibilidad contractual</dt><dd>{{ selectedTemplate.contractual_available ? 'Disponible · integridad verificada' : selectedTemplate.integrity_valid === false ? 'No disponible · integridad inválida' : 'No disponible · requiere versión activa aprobada' }}</dd></div><div><dt>Compatibilidad TEST</dt><dd>Plantilla {{ selectedTemplate.mode_compatibility?.test?.template_available ? 'disponible' : 'no disponible' }} · firma DocuSign {{ selectedTemplate.mode_compatibility?.test?.docusign_signing_available ? 'configuración reportada' : 'no disponible / no confirmada' }}</dd></div><div><dt>Compatibilidad LIVE</dt><dd>Plantilla {{ selectedTemplate.mode_compatibility?.live?.template_available ? 'disponible' : 'no disponible' }} · DocuSign LIVE {{ selectedTemplate.mode_compatibility?.live?.docusign_signing_available === false ? 'deshabilitado' : 'no confirmado' }}</dd></div></dl>
          <p v-if="selectedTemplate.is_sky_group_draft" class="ael-contract-muted">Plantilla ejecutiva SKY GROUP LLC · versión {{ selectedTemplate.version }} · estado {{ displayState(selectedTemplate.status) }}. El PDF de revisión contiene datos sintéticos y no crea una reservación, contrato individual ni envelope DocuSign.</p>
          <div v-if="selectedTemplate.is_sky_group_draft && ['draft','pending_approval'].includes(selectedTemplate.status)" class="ael-contract-actions"><button class="ael-button" type="button" :disabled="Boolean(busy)" @click="previewTemplate(false)">{{ busy === 'preview-template' ? 'Generando…' : 'Ver PDF de revisión' }}</button><button class="ael-button" type="button" :disabled="Boolean(busy)" @click="previewTemplate(true)">{{ busy === 'download-template' ? 'Preparando…' : 'Descargar PDF de revisión' }}</button></div>
          <dl class="ael-contract-facts"><div><dt>Creada por</dt><dd>{{ selectedTemplate.responsible?.created_by || '—' }}</dd></div><div><dt>Enviada por</dt><dd>{{ selectedTemplate.responsible?.submitted_by || '—' }}</dd></div><div><dt>Aprobada por</dt><dd>{{ selectedTemplate.responsible?.approved_by || '—' }}</dd></div><div><dt>Rechazada por</dt><dd>{{ selectedTemplate.responsible?.rejected_by || '—' }}</dd></div><div><dt>Enviada</dt><dd>{{ displayDate(selectedTemplate.submitted_at) }}</dd></div><div><dt>Referencia</dt><dd>{{ selectedTemplate.approval_reference || '—' }}</dd></div><div><dt>Aprobada</dt><dd>{{ displayDate(selectedTemplate.approved_at) }}</dd></div><div><dt>Activada TEST</dt><dd>{{ displayDate(selectedTemplate.test_activated_at) }}</dd></div><div><dt>Activada LIVE</dt><dd>{{ displayDate(selectedTemplate.live_activated_at) }}</dd></div><div><dt>Rechazada</dt><dd>{{ displayDate(selectedTemplate.rejected_at) }}</dd></div><div><dt>Retirada</dt><dd>{{ displayDate(selectedTemplate.retired_at) }}</dd></div></dl>
          <p v-if="selectedTemplate.rejection_reason" class="ael-contract-reasons">Motivo de rechazo: {{ selectedTemplate.rejection_reason }}</p>
          <section v-if="selectedTemplate.actions?.view_content" class="ael-contract-template-content"><h3>Identidad legal</h3><dl class="ael-contract-facts"><div><dt>Empresa</dt><dd>{{ selectedTemplate.company_snapshot?.legal_name || '—' }}</dd></div><div><dt>Identificación</dt><dd>{{ selectedTemplate.company_snapshot?.identification || '—' }}</dd></div><div><dt>Contacto</dt><dd>{{ selectedTemplate.company_snapshot?.contact || '—' }}</dd></div></dl><h3>Contenido contractual</h3><article v-for="(section, index) in selectedTemplate.legal_sections || []" :key="`${index}-${section.title}`" class="ael-contract-legal-section"><h4>{{ section.title }}</h4><p>{{ section.body }}</p></article></section>
          <p v-if="selectedTemplate.is_sky_group_draft" class="ael-contract-muted">Firmante corporativo configurado: {{ selectedTemplate.company_snapshot?.authorized_representative_user_id ? (representativeCandidates.find((candidate) => candidate.id === selectedTemplate.company_snapshot.authorized_representative_user_id)?.name || `usuario #${selectedTemplate.company_snapshot.authorized_representative_user_id}`) : 'pendiente' }} · representa SKY GROUP LLC · orden: {{ selectedTemplate.company_snapshot?.signature_order === 'client_first' ? 'cliente y luego representante' : 'representante y luego cliente' }} · facultades: {{ selectedTemplate.company_snapshot?.authorized_representative_authority_confirmed && selectedTemplate.company_snapshot?.authorized_representative_authority_reference ? 'referencia registrada' : 'pendiente' }}.</p>
          <p v-if="selectedTemplate.is_sky_group_draft && !selectedTemplate.signer_configuration_ready" class="ael-contract-muted">Activación bloqueada hasta asignar un administrador activo con correo verificado como representante autorizado. La aprobación no se omite.</p>
          <p v-if="selectedTemplate.actions?.approve === false && selectedTemplate.approval_block_reason" class="ael-contract-muted">Aprobación no disponible: {{ selectedTemplate.approval_block_reason }}</p>
          <div v-if="selectedTemplate.is_sky_group_draft && selectedTemplate.actions?.view_content" class="ael-contract-clone">
            <label>Crear borrador desde este contenido<input v-model.trim="cloneVersion" maxlength="80" /></label>
            <label class="ael-contract-clone-confirm"><input v-model="cloneAuthorityConfirmed" type="checkbox" /><span>Confirmo que revisé de nuevo la identidad, facultades y orden del representante copiados a la nueva versión.</span></label>
            <button class="ael-button" type="button" :disabled="Boolean(busy) || !cloneVersion.trim() || !cloneAuthorityConfirmed" @click="cloneSelectedTemplate">Crear borrador {{ cloneVersion || '…' }}</button>
            <p class="ael-contract-muted">Copia identidad, representante, orden de firma y cláusulas. Laravel calculará hashes nuevos con la vista PDF actual. No modifica esta versión.</p>
          </div>
          <label v-if="selectedTemplate.actions?.approve" class="ael-contract-approval-input">Referencia de aprobación<input v-model.trim="approvalReference" minlength="8" maxlength="160" /></label>
          <label v-if="selectedTemplate.actions?.reject" class="ael-contract-approval-input">Motivo de rechazo<textarea v-model.trim="rejectionReason" minlength="10" maxlength="2000" rows="3" /></label>
          <label v-if="selectedTemplate.status === 'approved'" class="ael-contract-approval-input">Ambiente de activación<select v-model="activationScope"><option value="test">TEST</option><option value="live">LIVE</option></select></label>
          <p v-if="selectedTemplate.status === 'approved'" class="ael-contract-muted">Cada ambiente utiliza su propia plantilla activa. No hay fallback entre TEST y LIVE; las reservaciones conservan la versión que ya tienen asignada.</p>
          <div class="ael-contract-actions"><button v-if="selectedTemplate.actions?.submit" class="ael-button" type="button" :disabled="busy.length > 0" @click="submitTemplate">{{ busy === 'submit' ? 'Enviando…' : 'Enviar a revisión' }}</button><button v-if="selectedTemplate.actions?.approve" class="ael-button" type="button" :disabled="busy.length > 0 || approvalReference.trim().length < 8" @click="approveTemplate">{{ busy === 'approve' ? 'Aprobando…' : 'Aprobar plantilla' }}</button><button v-if="selectedTemplate.actions?.reject" class="ael-button" type="button" :disabled="busy.length > 0 || rejectionReason.trim().length < 10" @click="rejectTemplate">{{ busy === 'reject' ? 'Rechazando…' : 'Rechazar versión' }}</button><button v-if="selectedTemplate.actions?.activation_scopes?.[activationScope]" class="ael-button ael-primary" type="button" :disabled="busy.length > 0" @click="activateTemplate">{{ busy === 'activate' ? 'Activando…' : `Activar en ${activationScope.toUpperCase()}` }}</button><button v-if="selectedTemplate.actions?.retire" class="ael-button" type="button" :disabled="busy.length > 0" @click="retireTemplate">{{ busy === 'retire' ? 'Retirando…' : 'Retirar versión' }}</button><button v-if="selectedTemplate.actions?.view_history" class="ael-button" type="button" @click="openAuditForTemplate">Consultar historial</button></div>
          <p v-if="selectedTemplate.actions?.edit === false" class="ael-contract-muted">Las versiones enviadas o históricas son inmutables. Crea un borrador para proponer contenido nuevo.</p>
        </template>
      </section>
    </section>

    <section v-else-if="activeTab === 'terms'" class="ael-contract-layout" aria-label="Términos Empty Legs">
      <div class="ael-contract-main">
        <section class="ael-panel">
          <h2>Versiones de términos</h2>
          <p>Un borrador no se muestra a clientes. La activación requiere envío y aprobación por una persona distinta de quien creó la versión.</p>
          <p class="ael-contract-api-limit">Aceptaciones registradas: no confirmables desde el API administrativo disponible; esta vista no las consulta ni modifica.</p>
          <p v-if="termsError" class="ael-error" role="alert">{{ termsError }}</p>
          <p v-else-if="termsLoading" role="status">Consultando versiones en Laravel…</p>
          <p v-else-if="!termsVersions.length" role="status">No hay términos registrados ni activos. El anticipo comercial permanece bloqueado.</p>
          <form class="ael-contract-filters" @submit.prevent="createTermsDraft">
            <label>Versión<input v-model.trim="termsForm.version" maxlength="80" required /></label>
            <label class="ael-contract-terms-editor">Texto completo<textarea v-model="termsForm.content" minlength="100" maxlength="100000" rows="12" required /></label>
            <button class="ael-button" type="submit" :disabled="busy.length > 0 || termsForm.content.trim().length < 100">Crear borrador</button>
          </form>
        </section>
        <article v-for="item in termsVersions" :key="item.id" class="ael-panel">
          <header class="ael-contract-section-heading">
            <div><h3>Versión {{ item.version }}</h3><p>Estado: {{ displayState(item.status) }} · SHA-256: {{ item.content_sha256 }}</p></div>
            <span class="ael-contract-chip" :data-state="item.status">{{ displayState(item.status) }}</span>
          </header>
          <dl class="ael-contract-facts"><div><dt>Creada</dt><dd>{{ displayDate(item.created_at) }}</dd></div><div><dt>Aprobada</dt><dd>{{ displayDate(item.approved_at) }}</dd></div><div><dt>Activada</dt><dd>{{ displayDate(item.activated_at) }}</dd></div><div><dt>Aprobador (ID)</dt><dd>{{ item.approved_by_user_id || 'No confirmado' }}</dd></div></dl>
          <p v-if="item.approval_reference">Referencia de aprobación: {{ item.approval_reference }}</p>
          <label v-if="item.status === 'pending_approval'">Referencia de aprobación<input v-model.trim="termsApprovalReference" minlength="8" maxlength="160" /></label>
          <div class="ael-contract-detail-actions">
            <button v-if="item.status === 'draft'" class="ael-button" type="button" :disabled="busy.length > 0" @click="transitionTerms('submit', item)">Enviar a aprobación</button>
            <button v-if="item.status === 'pending_approval'" class="ael-button" type="button" :disabled="busy.length > 0 || termsApprovalReference.trim().length < 8" @click="transitionTerms('approve', item)">Aprobar versión</button>
            <button v-if="item.status === 'approved'" class="ael-button" type="button" :disabled="busy.length > 0" @click="transitionTerms('activate', item)">Activar términos aprobados</button>
            <button v-if="item.status === 'active'" class="ael-button" type="button" :disabled="busy.length > 0" @click="transitionTerms('retire', item)">Retirar versión activa</button>
          </div>
        </article>
      </div>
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
.ael-contracts {
  --contract-bg: #edf2f7;
  --contract-surface: #fff;
  --contract-navy: #142c45;
  --contract-blue: #153b59;
  --contract-gold: #b89a58;
  --contract-muted: #65758a;
  --contract-border: #dce4eb;
  --contract-success: #328367;
  box-sizing: border-box;
  display: grid;
  gap: 1rem;
  min-width: 0;
  padding: clamp(0.75rem, 1.7vw, 1.5rem);
  background: var(--contract-bg);
  color: var(--contract-navy);
  line-height: 1.45;
}
.ael-contracts *, .ael-contracts *::before, .ael-contracts *::after { box-sizing: border-box; }
.ael-contracts :is(h1,h2,h3,h4,p,dl,ol,ul) { margin-top: 0; }
.ael-contracts :is(h1,h2,h3,h4,strong,span,small,td,th,dd,dt,label,p,summary) { color: inherit; }
.ael-contract-automation { display: grid; gap: .65rem; margin-top: 1rem; padding: 1rem; border: 1px solid rgba(201, 164, 92, .32); border-radius: 14px; background: rgba(13, 31, 53, .035); }
.ael-contract-automation h3,.ael-contract-automation p { margin: 0; }
.ael-contract-policy-toggle { display: flex; align-items: center; gap: .65rem; min-height: 2.75rem; }
.ael-contract-policy-toggle strong { margin-left: auto; color: var(--contract-blue); }
.ael-contract-policy-toggle.is-locked { opacity: .72; }
.ael-contract-automation > label:not(.ael-contract-policy-toggle) { display: grid; gap: .35rem; max-width: 34rem; }
.ael-contracts :focus-visible { outline: 3px solid var(--contract-gold); outline-offset: 3px; }
.ael-contracts .ael-panel,
.ael-contracts .ael-contract-diagnostics {
  min-width: 0;
  padding: clamp(0.9rem, 1.35vw, 1.25rem);
  border: 1px solid var(--contract-border);
  border-radius: 0.8rem;
  background: var(--contract-surface);
  color: var(--contract-navy);
  box-shadow: 0 2px 8px rgb(20 44 69 / 4%);
}
.ael-contract-header,
.ael-contract-section-heading,
.ael-contract-diagnostics-heading,
.ael-contract-preview header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.ael-contract-header { align-items: flex-end; padding-bottom: 0.2rem; }
.ael-contract-header h1 { margin: 0; color: var(--contract-navy); font-size: clamp(1.65rem, 2vw, 2.15rem); letter-spacing: -0.035em; }
.ael-contract-header p { margin: 0.2rem 0 0; color: var(--contract-muted); }
.ael-contract-eyebrow { margin: 0 0 0.2rem !important; color: var(--contract-gold) !important; font-size: 0.69rem; font-weight: 800; letter-spacing: 0.12em; }
.ael-contract-nav { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.85rem; color: var(--contract-muted); font-size: 0.78rem; }
.ael-contract-nav a { color: var(--contract-blue); text-decoration: none; }
.ael-contract-nav a:hover { text-decoration: underline; }
.ael-contract-nav span { color: var(--contract-muted); }
.ael-contract-refresh { display: grid; justify-items: end; gap: 0.35rem; }
.ael-contract-refresh > span { font-size: 0.75rem; }
.ael-contracts .ael-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-height: 2.45rem;
  padding: 0.55rem 0.85rem;
  border: 1px solid var(--contract-border);
  border-radius: 0.55rem;
  background: #fff;
  color: var(--contract-navy) !important;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease;
}
.ael-contracts .ael-button:hover:not(:disabled) { border-color: var(--contract-gold); background: #faf8f2; }
.ael-contracts .ael-button:active:not(:disabled) { transform: translateY(1px); }
.ael-contracts .ael-button:disabled { opacity: 0.55; cursor: not-allowed; }
.ael-contracts .ael-button.ael-primary { border-color: var(--contract-navy); background: var(--contract-navy); color: #fff !important; }
.ael-contracts .ael-button.ael-primary:hover:not(:disabled) { border-color: var(--contract-blue); background: var(--contract-blue); }
.ael-button-compact { min-height: 2rem !important; padding: 0.38rem 0.62rem !important; font-size: 0.77rem !important; }
.ael-contract-metrics { display: grid; gap: 0.55rem; }
.ael-contract-subheading { margin: 0; color: var(--contract-navy); font-size: 0.88rem; font-weight: 800; }
.ael-contract-metric-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.65rem; }
.ael-contract-metric {
  position: relative;
  display: grid;
  grid-template-columns: 2.35rem minmax(0,1fr);
  grid-template-rows: auto auto;
  align-items: center;
  gap: 0.1rem 0.65rem;
  min-width: 0;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--contract-border);
  border-radius: 0.65rem;
  background: #fff;
}
.ael-contract-metric-icon { grid-row: 1 / 3; display: grid; width: 2.25rem; height: 2.25rem; place-items: center; border-radius: 0.55rem; background: #f2f5f8; color: var(--contract-blue) !important; font-size: 1rem; font-weight: 800; }
.ael-contract-metric-label { color: var(--contract-muted) !important; font-size: 0.77rem; }
.ael-contract-metric strong { color: var(--contract-navy) !important; font-size: 1.25rem; font-variant-numeric: tabular-nums; }
.ael-contract-metric[data-metric='contracts_signed'] .ael-contract-metric-icon,
.ael-contract-metric[data-metric='signed_documents_available'] .ael-contract-metric-icon { background: #edf6f2; color: var(--contract-success) !important; }
.ael-contract-metric[data-metric='contracts_with_errors'] .ael-contract-metric-icon { background: #fbf1ee; color: #9a4b3c !important; }
.ael-contract-complementary { padding-top: 0.45rem; border-top: 1px solid var(--contract-border); }
.ael-contract-complementary summary,.ael-contract-template-counts summary { color: var(--contract-blue) !important; font-size: 0.8rem; font-weight: 750; cursor: pointer; }
.ael-contract-complementary .ael-contract-metric-grid { margin-top: 0.55rem; grid-template-columns: repeat(5, minmax(0, 1fr)); }
.ael-contract-complementary .ael-contract-metric { grid-template-columns: 1.8rem minmax(0,1fr); padding: 0.6rem; }
.ael-contract-complementary .ael-contract-metric-icon { width: 1.75rem; height: 1.75rem; }
.ael-contract-complementary .ael-contract-metric strong { font-size: 1.05rem; }
.ael-contract-template-counts { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem 1rem; padding-top: 0.45rem; border-top: 1px solid var(--contract-border); color: var(--contract-muted); font-size: 0.77rem; }
.ael-contract-tabs { display: flex; flex-wrap: wrap; gap: 0.4rem; padding: 0.3rem; border: 1px solid var(--contract-border); border-radius: 0.7rem; background: #e5ebf1; }
.ael-contract-tab { display: inline-flex; align-items: center; gap: 0.5rem; min-height: 2.6rem; padding: 0.55rem 0.85rem; border: 1px solid transparent; border-radius: 0.5rem; background: transparent; color: var(--contract-muted); font: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
.ael-contract-tab:hover { color: var(--contract-navy); background: rgb(255 255 255 / 65%); }
.ael-contract-tab-active { border-color: #e4d8b8; background: #fff; color: var(--contract-navy); box-shadow: 0 1px 3px rgb(20 44 69 / 8%); }
.ael-contract-tab-icon { display: grid; width: 1.45rem; height: 1.45rem; place-items: center; border-radius: 0.35rem; color: var(--contract-blue); font-size: 0.95rem; }
.ael-contract-diagnostics { display: grid; gap: 0.7rem; }
.ael-contract-diagnostics h2 { margin: 0; font-size: 0.97rem; }
.ael-contract-state-chip { padding: 0.3rem 0.55rem; border: 1px solid var(--contract-border); border-radius: 999px; color: var(--contract-muted); font-size: 0.72rem; }
.ael-contract-diagnostic-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 0.6rem; }
.ael-contract-diagnostic-grid article { display: grid; align-content: start; gap: 0.25rem; min-width: 0; padding: 0.65rem 0.75rem; border-left: 2px solid var(--contract-gold); background: #f8fafc; }
.ael-contract-diagnostic-grid article > span { color: var(--contract-muted); font-size: 0.73rem; }
.ael-contract-diagnostic-grid article strong { font-size: 0.87rem; }
.ael-contract-diagnostic-grid article small { color: var(--contract-muted) !important; font-size: 0.7rem; }
.ael-contract-api-limit { margin: 0; color: var(--contract-muted) !important; font-size: 0.73rem; }
.ael-contract-state { margin: 0; padding: 0.8rem; border: 1px dashed var(--contract-border); border-radius: 0.55rem; background: #f8fafc; color: var(--contract-muted) !important; }
.ael-contract-state.is-error,.ael-contracts .ael-error { border-color: #e6c4bf; background: #fff8f6; color: #853d32 !important; }
.ael-contract-notice { padding: 0.65rem 0.8rem; border: 1px solid #bfddcf; border-radius: 0.55rem; background: #f2f8f5; color: #25674f !important; }
.ael-contract-layout { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(19rem, 0.8fr); gap: 0.8rem; align-items: start; }
.ael-contract-main { display: grid; gap: 0.8rem; min-width: 0; }
.ael-contract-section-heading { align-items: flex-start; margin-bottom: 0.75rem; }
.ael-contract-section-heading h2,.ael-contract-section-heading h3 { margin: 0; color: var(--contract-navy); }
.ael-contract-section-heading p { margin: 0.25rem 0 0; color: var(--contract-muted) !important; font-size: 0.82rem; }
.ael-contract-filters,.ael-contract-create-form { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 0.65rem; align-items: end; margin-bottom: 0.75rem; }
.ael-contract-filters label,.ael-contract-create-form label,.ael-contract-approval-input,.ael-contract-clone label { display: grid; gap: 0.28rem; min-width: 0; color: var(--contract-navy) !important; font-size: 0.76rem; font-weight: 700; }
.ael-contract-clone { display: grid; grid-template-columns: minmax(10rem, 0.7fr) auto; align-items: end; gap: 0.45rem; margin: 0.75rem 0; padding: 0.7rem; border: 1px solid var(--contract-border); border-radius: 0.55rem; }
.ael-contract-clone .ael-contract-clone-confirm { display: flex; grid-column: 1 / -1; align-items: flex-start; gap: 0.45rem; }
.ael-contract-clone-confirm input { margin-top: 0.15rem; }
.ael-contract-clone p { grid-column: 1 / -1; margin: 0; }
.ael-contract-test-authorization > h2 { margin: 0 0 0.3rem; color: var(--contract-navy); font-size: 1rem; }
.ael-contract-test-authorization > p { margin: 0.25rem 0 0.65rem; color: var(--contract-muted) !important; font-size: 0.8rem; }
.ael-contract-test-auth-form { display: flex; flex-wrap: wrap; align-items: end; gap: 0.5rem; margin: 0.5rem 0; }
.ael-contract-test-auth-form label { display: grid; flex: 1 1 13rem; gap: 0.28rem; color: var(--contract-navy) !important; font-size: 0.76rem; font-weight: 700; }
.ael-contract-test-auth-form input { width: 100%; min-width: 0; min-height: 2.4rem; padding: 0.55rem 0.65rem; border: 1px solid var(--contract-border); border-radius: 0.5rem; background: #fff; color: var(--contract-navy) !important; font: inherit; font-size: 0.83rem; }
.ael-contract-filters input,.ael-contract-filters select,.ael-contract-create-form input,.ael-contract-create-form textarea,.ael-contract-approval-input input,.ael-contract-terms-editor textarea {
  width: 100%; min-width: 0; min-height: 2.4rem; padding: 0.55rem 0.65rem; border: 1px solid var(--contract-border); border-radius: 0.5rem; background: #fff; color: var(--contract-navy) !important; font: inherit; font-size: 0.83rem;
}
.ael-contracts textarea { resize: vertical; }
.ael-contract-filters :is(input,select):focus,.ael-contract-create-form :is(input,textarea):focus,.ael-contract-approval-input input:focus { border-color: var(--contract-gold); outline: 2px solid rgb(184 154 88 / 22%); }
.ael-contract-filter-actions { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.ael-contract-table-scroll { max-width: 100%; overflow-x: auto; border: 1px solid var(--contract-border); border-radius: 0.6rem; }
.ael-contract-table { width: 100%; min-width: 65rem; border-collapse: separate; border-spacing: 0; color: var(--contract-navy); font-size: 0.76rem; }
.ael-contract-table th { padding: 0.68rem 0.6rem; border-bottom: 1px solid var(--contract-border); background: #f4f7fa; color: #53667d !important; font-size: 0.65rem; font-weight: 800; letter-spacing: 0.04em; text-align: left; text-transform: uppercase; white-space: nowrap; }
.ael-contract-table td { max-width: 14rem; padding: 0.68rem 0.6rem; border-bottom: 1px solid #edf1f5; color: var(--contract-navy) !important; vertical-align: top; }
.ael-contract-table tbody tr:last-child td { border-bottom: 0; }
.ael-contract-table tbody tr:hover { background: #fafbfd; }
.ael-contract-table tbody tr.is-selected { background: #fbf8f0; }
.ael-contract-table td:first-child { min-width: 10rem; }
.ael-contract-table td small { display: block; margin-top: 0.2rem; color: var(--contract-muted) !important; font-size: 0.7rem; }
.ael-contract-chip { display: inline-flex; align-items: center; width: fit-content; padding: 0.22rem 0.5rem; border: 1px solid #dce4eb; border-radius: 999px; background: #f2f5f8; color: #44576d !important; font-size: 0.69rem; font-weight: 750; white-space: nowrap; }
.ael-contract-chip[data-state='signed'],.ael-contract-chip[data-state='active'] { border-color: #c4dfd2; background: #edf6f2; color: #286b54 !important; }
.ael-contract-chip[data-state='generation_failed'],.ael-contract-chip[data-state='failed'],.ael-contract-chip[data-state='cancelled'] { border-color: #e8c8c2; background: #fff3f0; color: #8e4438 !important; }
.ael-contract-unconfirmed { color: var(--contract-muted) !important; font-size: 0.7rem; }
.ael-contract-pager { display: flex; justify-content: space-between; align-items: center; gap: 0.6rem; margin-top: 0.75rem; color: var(--contract-muted); font-size: 0.77rem; }
.ael-contract-pager span { text-align: center; }
.ael-contract-muted { color: var(--contract-muted) !important; font-size: 0.8rem; }
.ael-contract-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(9rem,1fr)); gap: 0.5rem 0.75rem; margin: 0.5rem 0 0.85rem; }
.ael-contract-verification-actions { display: grid; gap: 0.45rem; margin-top: 0.55rem; }
.ael-contract-verification-row { display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; padding: 0.5rem; border: 1px solid var(--contract-border); border-radius: 0.45rem; }
.ael-contract-facts div { min-width: 0; padding: 0.35rem 0; border-bottom: 1px solid var(--contract-border); }
.ael-contract-facts dt { color: var(--contract-muted) !important; font-size: 0.72rem; }
.ael-contract-facts dd { margin: 0.12rem 0 0; color: var(--contract-navy) !important; font-size: 0.8rem; font-weight: 650; overflow-wrap: anywhere; }
.ael-contract-documents h3,.ael-contract-template-content h3 { margin-bottom: 0.35rem; font-size: 0.9rem; }
.ael-contract-document-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.65rem; padding: 0.65rem 0; border-top: 1px solid var(--contract-border); font-size: 0.78rem; }
.ael-contract-document-row > div,.ael-contract-actions,.ael-contract-detail-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; }
.ael-contract-reasons { padding-left: 1.2rem; color: #824b37; font-size: 0.79rem; }
.ael-contract-legal-section { padding: 0.5rem 0; border-top: 1px solid var(--contract-border); }
.ael-contract-legal-section h4 { margin: 0; font-size: 0.8rem; }
.ael-contract-legal-section p { margin: 0.25rem 0 0; color: var(--contract-muted) !important; font-size: 0.78rem; white-space: pre-wrap; overflow-wrap: anywhere; }
.ael-contract-section { grid-column: 1 / -1; display: grid; gap: 0.5rem; min-width: 0; padding: 0.75rem; border: 1px solid var(--contract-border); border-radius: 0.55rem; }
.ael-contract-create > p { margin: -0.25rem 0 0.7rem; color: var(--contract-muted) !important; font-size: 0.78rem; }
.ael-contract-create-form { grid-template-columns: repeat(2,minmax(0,1fr)); }
.ael-contract-create-form .ael-contract-actions { grid-column: 1 / -1; }
.ael-contract-create-form .ael-contract-authority-check { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 0.55rem; padding: 0.65rem; border: 1px solid var(--contract-border); border-radius: 0.5rem; background: #f8fafc; line-height: 1.45; }
.ael-contract-create-form .ael-contract-authority-check input { width: 1.1rem; min-width: 1.1rem; min-height: 1.1rem; margin-top: 0.08rem; padding: 0; accent-color: var(--contract-navy); }
.ael-contract-records { display: grid; gap: 0.45rem; }
.ael-contract-record { display: grid; grid-template-columns: minmax(0,1fr) auto auto; align-items: center; gap: 0.65rem; padding: 0.65rem; border: 1px solid var(--contract-border); border-radius: 0.55rem; }
.ael-contract-record.is-selected { border-color: var(--contract-gold); }
.ael-contract-record-main,.ael-contract-record-meta { display: grid; gap: 0.18rem; min-width: 0; }
.ael-contract-record-main strong { color: var(--contract-navy) !important; font-size: 0.85rem; }
.ael-contract-record-main small,.ael-contract-record-meta small,.ael-contract-event > div span { color: var(--contract-muted) !important; font-size: 0.7rem; }
.ael-contract-preview-backdrop { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 1rem; background: rgb(13 25 39 / 72%); }
.ael-contract-preview { display: grid; grid-template-rows: auto minmax(0,1fr); width: min(75rem,100%); height: min(88vh,60rem); padding: 0.8rem; border-radius: 0.65rem; background: #fff; color: var(--contract-navy); }
.ael-contract-preview iframe { width: 100%; height: 100%; border: 1px solid var(--contract-border); }
.ael-contract-complementary { margin-top: 0.1rem; }
.ael-contract-event-list { display: grid; gap: 0.25rem; margin: 0; padding: 0 0 0 1rem; list-style: none; }
.ael-contract-event { position: relative; padding: 0.8rem 0 0.8rem 1rem; border-left: 1px solid var(--contract-border); }
.ael-contract-event::before { position: absolute; top: 1.05rem; left: -0.28rem; width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--contract-gold); content: ''; }
.ael-contract-event > div { display: grid; gap: 0.15rem; }
.ael-contract-event p { margin: 0.3rem 0 0; color: var(--contract-muted) !important; font-size: 0.78rem; }
.ael-contract-terms-editor { grid-column: 1 / -1; }
.ael-contract-terms-editor textarea { min-height: 12rem; }
.ael-contract-detail-actions { margin-top: 0.65rem; }
@media (max-width: 1100px) {
  .ael-contract-complementary .ael-contract-metric-grid { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .ael-contract-diagnostic-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .ael-contract-layout { grid-template-columns: minmax(0,1fr); }
  .ael-contract-clone { grid-template-columns: minmax(0,1fr); }
  .ael-contract-detail { grid-row: auto; }
}
@media (max-width: 720px) {
  .ael-contract-header { align-items: flex-start; flex-direction: column; }
  .ael-contract-refresh { justify-items: start; }
  .ael-contract-metric-grid,.ael-contract-complementary .ael-contract-metric-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .ael-contract-filters { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .ael-contract-tabs { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); }
  .ael-contract-tab { justify-content: flex-start; min-width: 0; text-align: left; }
}
@media (max-width: 480px) {
  .ael-contracts { gap: 0.7rem; padding: 0.65rem; }
  .ael-contract-metric-grid,.ael-contract-complementary .ael-contract-metric-grid,.ael-contract-diagnostic-grid,.ael-contract-filters,.ael-contract-create-form { grid-template-columns: minmax(0,1fr); }
  .ael-contract-table { min-width: 60rem; }
  .ael-contract-pager { flex-wrap: wrap; justify-content: center; }
  .ael-contract-pager span { width: 100%; order: -1; }
  .ael-contract-document-row { flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
  .ael-contracts *, .ael-contracts *::before, .ael-contracts *::after { scroll-behavior: auto !important; transition-duration: 0.01ms !important; }
}
</style>
