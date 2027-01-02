<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { api } from '../../../../lib/api'
import { normalizeApiError } from '../../../../lib/apiError'
import CrewOperationsAuditLog from './CrewOperationsAuditLog.vue'
import CrewOperationDetailDrawer from './CrewOperationDetailDrawer.vue'
import CrewOperationLogbookView from './CrewOperationLogbookView.vue'
import CrewOperationsFilters from './CrewOperationsFilters.vue'
import CrewOperationsTable from './CrewOperationsTable.vue'
import { useCrewOperations } from '../composables/useCrewOperations'

const props = defineProps({
  crewMembers: { type: Array, required: true },
  operations: { type: Array, required: true },
  auditEntries: { type: Array, required: true },
})

const emit = defineEmits(['assign-crew'])

const controller = reactive(useCrewOperations(props, { viewMode: 'operations' }))
const metricsPeriod = ref('month')
const metricsPanelOpen = ref(false)
const metricsLoading = ref(false)
const metricsError = ref('')
const operationalMetrics = ref(null)
const metricsLoadedPeriod = ref('')
const assignmentSuccessMessage = ref('')
const assignmentLoadingByOperation = reactive({})
const refreshingOperations = ref(false)
const refreshFeedback = ref('')
const detailDrawerOpen = ref(false)
const isDrawerViewport = ref(typeof window !== 'undefined' && window.innerWidth <= 1400)
const ADMIN_CREW_METRICS_TIMEOUT_MS = 60000

async function loadMetrics() {
  if (metricsLoading.value) return
  metricsLoading.value = true
  metricsError.value = ''
  try {
    const response = await api.get('/admin/crew/metrics', {
      query: { period: metricsPeriod.value },
      timeoutMs: ADMIN_CREW_METRICS_TIMEOUT_MS,
    })
    operationalMetrics.value = response.metrics || response.data?.metrics || null
    metricsLoadedPeriod.value = metricsPeriod.value
  } catch (error) {
    metricsError.value = normalizeApiError(error).message
  } finally {
    metricsLoading.value = false
  }
}

function rateLabel(rate) {
  return rate?.percentage == null ? 'Sin registros' : `${rate.percentage}%`
}

function openMetricsPanel() {
  metricsPanelOpen.value = true
  if (metricsLoadedPeriod.value !== metricsPeriod.value) void loadMetrics()
}

function closeMetricsPanel() {
  if (!metricsLoading.value) metricsPanelOpen.value = false
}

async function refreshOperations() {
  if (refreshingOperations.value) return
  refreshingOperations.value = true
  refreshFeedback.value = ''
  try {
    await new Promise((resolve, reject) => emit('refresh', { resolve, reject }))
    refreshFeedback.value = 'Información actualizada.'
  } catch (error) {
    refreshFeedback.value = normalizeApiError(error).message || 'No fue posible actualizar los vuelos.'
  } finally {
    refreshingOperations.value = false
  }
}

function openOperationDetail(operationId) {
  controller.selectedOperationId = operationId
  detailDrawerOpen.value = true
}

function closeOperationDetail() {
  detailDrawerOpen.value = false
  if (!isDrawerViewport.value) controller.selectedOperationId = null
}

function handleViewportResize() {
  isDrawerViewport.value = window.innerWidth <= 1400
}

function handleOperationsEscape(event) {
  if (event.key !== 'Escape') return
  if (metricsPanelOpen.value) closeMetricsPanel()
  else if (isDrawerViewport.value) closeOperationDetail()
}

onMounted(() => {
  window.addEventListener('keydown', handleOperationsEscape)
  window.addEventListener('resize', handleViewportResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleOperationsEscape)
  window.removeEventListener('resize', handleViewportResize)
})

function formatDateTime(value) {
  if (!value) return 'Por definir'
  const normalized = String(value).includes('T') ? String(value) : `${value}T08:00`
  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return String(value)

  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function operationStatusLabel(operation = {}) {
  return operation.workflowStatus || operation.status || 'Pendiente'
}

function auditEntrySummary(entry = {}) {
  const detail = String(entry.detail || '').trim()
  const segments = detail.split('·').map((segment) => segment.trim()).filter(Boolean)

  return {
    headline: segments[0] || detail || 'Movimiento operativo',
    meta: segments.slice(1),
  }
}

function auditEntryTone(entry = {}) {
  const normalized = String(`${entry.title || ''} ${entry.detail || ''}`).toLowerCase()
  if (normalized.includes('rechaz')) return 'chip-danger'
  if (normalized.includes('confirm')) return 'chip-success'
  if (normalized.includes('cambio') || normalized.includes('revision')) return 'chip-warning'
  return 'chip-info'
}

async function handleAssign(operationId) {
  const operation = controller.filteredOperations.find((item) => Number(item.id || 0) === Number(operationId || 0))
  if (!operation) return

  const error = controller.validateAssignmentDraft(operation)
  controller.assignmentErrors[operationId] = error
  assignmentSuccessMessage.value = ''
  if (error) return

  const payload = controller.assignmentPayloadFor(operation)
  if (!payload) return

  assignmentLoadingByOperation[operationId] = true

  emit('assign-crew', {
    operationId,
    crewId: Number(payload.sobrecargo_user_id || 0),
    presentationTime: payload.presentation_time || '',
    note: controller.getDraft(operationId).note || '',
    onSuccess: ({ title, message } = {}) => {
      controller.clearAssignmentError(operationId)
      assignmentSuccessMessage.value = message || title || 'Sobrecargo listo.'
      controller.updateOperationLocalState(operationId, {
        crew: controller.selectedDraftCrew(operation)?.name || operation.crew,
        crewId: payload.sobrecargo_user_id,
        crewOperationalState: 'pending_crew_response',
        briefingTime: payload.presentation_time || '',
        crewAssignment: {
          status: 'pending_confirmation',
          rawStatus: 'pending_confirmation',
          assignedAt: new Date().toISOString(),
          presentationTime: payload.presentation_time || '',
        },
      })
      return { title, message }
    },
    onError: ({ message } = {}) => {
      controller.assignmentErrors[operationId] = message || 'No fue posible completar la asignacion.'
    },
    onComplete: () => {
      assignmentLoadingByOperation[operationId] = false
    },
  })
}

const selectedDraft = computed(() =>
  controller.selectedOperation ? controller.getDraft(controller.selectedOperation.id) : null,
)
const activeFilterCount = computed(() => [
  controller.searchTerm.trim(),
  controller.operationStatusFilter !== 'all',
  controller.assignmentFilter !== 'all',
  controller.baseFilter !== 'all',
  controller.providerFilter !== 'all',
].filter(Boolean).length)
const showOperationDetail = computed(() => Boolean(
  controller.activeTab === 'operations'
  && controller.selectedOperation
  && (!isDrawerViewport.value || detailDrawerOpen.value),
))

function clearFilters() {
  controller.searchTerm = ''
  controller.operationStatusFilter = 'all'
  controller.assignmentFilter = 'all'
  controller.baseFilter = 'all'
  controller.providerFilter = 'all'
}
</script>

<template>
  <section class="crew-workspace">
    <header class="workspace-head">
      <h3>Operaciones de sobrecargos</h3>
      <div class="workspace-head__actions">
        <button type="button" class="crew-tool-button" :disabled="refreshingOperations" :aria-busy="refreshingOperations" @click="refreshOperations">
          <span :class="{ 'is-spinning': refreshingOperations }" aria-hidden="true">↻</span>
          {{ refreshingOperations ? 'Actualizando' : 'Actualizar' }}
        </button>
        <button type="button" class="crew-metrics-button" @click="openMetricsPanel">Métricas</button>
      </div>
    </header>
    <p v-if="refreshFeedback" class="crew-refresh-feedback" role="status" aria-live="polite">{{ refreshFeedback }}</p>

    <section class="status-strip">
      <article v-for="item in controller.summaryCards" :key="item.label" class="signal-card">
        <div class="signal-card__icon" aria-hidden="true">{{ item.label === 'Vuelos' ? '✈' : item.label === 'Asignados' ? '✓' : item.label === 'Sin asignar' ? '○' : '!' }}</div>
        <div class="signal-card__body">
          <strong>{{ item.value }}</strong>
          <span>{{ item.label }}</span>
        </div>
      </article>
    </section>

    <CrewOperationsFilters
      :search-term="controller.searchTerm"
      :operation-status-filter="controller.operationStatusFilter"
      :assignment-filter="controller.assignmentFilter"
      :base-filter="controller.baseFilter"
      :provider-filter="controller.providerFilter"
      :status-options="controller.statusOptions"
      :base-options="controller.baseOptions"
      :provider-options="controller.providerOptions"
      :active-filter-count="activeFilterCount"
      @update:search-term="controller.searchTerm = $event"
      @update:operation-status-filter="controller.operationStatusFilter = $event"
      @update:assignment-filter="controller.assignmentFilter = $event"
      @update:base-filter="controller.baseFilter = $event"
      @update:provider-filter="controller.providerFilter = $event"
      @clear="clearFilters"
    />

    <div class="tabs-strip" role="tablist" aria-label="Operaciones de sobrecargos">
      <button
        type="button"
        class="tab-button"
        :class="{ 'tab-button--active': controller.activeTab === 'operations' }"
        @click="controller.activeTab = 'operations'"
      >
        <span>Vuelos</span>
        <strong>{{ controller.filteredOperations.length }}</strong>
      </button>
      <button
        type="button"
        class="tab-button"
        :class="{ 'tab-button--active': controller.activeTab === 'audit' }"
        @click="controller.activeTab = 'audit'"
      >
        <span>Bitácora general</span>
        <strong>{{ controller.auditQueue.length }}</strong>
      </button>
    </div>

    <CrewOperationLogbookView
      v-if="controller.activeTab === 'logbook' && controller.selectedOperation"
      :operation="controller.selectedOperation"
      :format-date-time="formatDateTime"
      @back="controller.activeTab = 'operations'"
    />

    <div v-else class="workspace-grid" :class="{ 'workspace-grid--assigned': controller.activeTab === 'operations' && controller.selectedOperation }">
      <CrewOperationsTable
        v-if="controller.activeTab === 'operations'"
        :operations="controller.filteredOperations"
        :selected-operation-id="controller.selectedOperation?.id || null"
        :operation-display-client="controller.operationDisplayClient"
        :operation-display-crew="(operation) => controller.operationDisplayCrew(operation, controller.linkedCrewForOperation(operation))"
        :operation-crew-state-label="(operation) => controller.operationCrewStateLabel(operation, controller.linkedCrewForOperation(operation))"
        :operation-assignment-badge-label="controller.operationAssignmentBadgeLabel"
        :operation-display-state="(operation) => controller.operationDisplayState(operation, controller.linkedCrewForOperation(operation))"
        :format-date-time="formatDateTime"
        @select="openOperationDetail"
        @open-detail="openOperationDetail"
      />

      <CrewOperationsAuditLog
        v-else
        :entries="controller.auditQueue"
        :selected-audit-id="controller.selectedAuditEntry?.id || null"
        :audit-entry-tone="auditEntryTone"
        :audit-entry-summary="auditEntrySummary"
        @select="controller.selectedAuditId = $event"
      />

      <div v-if="showOperationDetail && isDrawerViewport" class="crew-detail-backdrop" @click="closeOperationDetail"></div>
      <CrewOperationDetailDrawer
        v-if="showOperationDetail"
        :operation="controller.selectedOperation"
        :draft="selectedDraft"
        :assignable-crew="controller.assignableCrewMembers(controller.selectedOperation)"
        :availability-state="controller.availableCrewState(controller.selectedOperation)"
        :linked-crew-member="controller.linkedCrewForOperation(controller.selectedOperation)"
        :selected-crew-member="controller.selectedDraftCrew(controller.selectedOperation)"
        :selected-crew-availability-state="controller.selectedCrewAvailabilityState(controller.selectedOperation)"
        :assignment-eligibility-state="controller.assignmentEligibilityState(controller.selectedOperation)"
        :show-assignment-status-cards="false"
        :assignment-error="controller.assignmentErrors[controller.selectedOperation.id] || ''"
        :assignment-window-message="controller.assignmentWindowMessage(controller.selectedOperation)"
        :can-assign="controller.operationAllowsAssignment(controller.selectedOperation)"
        :can-submit-assignment="controller.canSubmitAssignment(controller.selectedOperation)"
        :is-closed="controller.isOperationClosed(controller.selectedOperation)"
        :assigning-crew="assignmentLoadingByOperation[controller.selectedOperation.id] === true"
        :loading-available-crew="controller.isLoadingAvailableCrewForOperation(controller.selectedOperation)"
        :format-date-time="formatDateTime"
        :operation-incident-label="controller.operationIncidentLabel"
        :humanize-status="controller.humanizeStatus"
        :tone-class="controller.toneClass"
        :operation-status-label="operationStatusLabel"
        :operation-crew-state-label="(operation) => controller.operationCrewStateLabel(operation, controller.linkedCrewForOperation(operation))"
        :operation-assignment-badge-label="controller.operationAssignmentBadgeLabel"
        :is-crew-ready-for-operation="controller.isCrewReadyForOperation"
        :assignment-success-message="assignmentSuccessMessage"
        :show-close-button="isDrawerViewport"
        @update-draft="(operationId, key, value) => controller.updateDraft(operationId, key, value)"
        @assign="handleAssign"
        @close="closeOperationDetail"
        @open-logbook="controller.activeTab = 'logbook'"
        @load-available="controller.ensureAvailableCrewForOperation(controller.selectedOperation)"
      />
    </div>

    <Teleport to="body">
      <div v-if="metricsPanelOpen" class="crew-metrics-backdrop" @click.self="closeMetricsPanel">
        <section class="crew-metrics-dialog" role="dialog" aria-modal="true" aria-labelledby="crew-metrics-title">
          <header class="crew-metrics-dialog__head">
            <div><p class="eyebrow">Indicadores de operación</p><h4 id="crew-metrics-title">Métricas operativas</h4></div>
            <button type="button" class="crew-dialog-close" aria-label="Cerrar métricas" :disabled="metricsLoading" @click="closeMetricsPanel">×</button>
          </header>
          <label class="crew-period-field">Periodo
            <select v-model="metricsPeriod" :disabled="metricsLoading" @change="loadMetrics">
              <option value="today">Hoy</option><option value="week">Semana</option><option value="month">Mes</option>
            </select>
          </label>
          <p v-if="metricsLoading" class="crew-metrics-state" aria-live="polite">Cargando métricas…</p>
          <p v-else-if="metricsError" class="crew-metrics-error" role="alert">{{ metricsError }} <button type="button" @click="loadMetrics">Reintentar</button></p>
          <div v-else-if="operationalMetrics" class="crew-metrics-grid">
            <article><span>Tasa de aceptación</span><strong>{{ rateLabel(operationalMetrics.response?.acceptance_rate) }}</strong><small>{{ operationalMetrics.response?.acceptance_rate?.denominator ? `${operationalMetrics.response.acceptance_rate.numerator} de ${operationalMetrics.response.acceptance_rate.denominator} respuestas` : 'Sin registros' }}</small></article>
            <article><span>Puntualidad</span><strong>{{ rateLabel(operationalMetrics.punctuality?.rate) }}</strong><small>{{ operationalMetrics.punctuality?.rate?.denominator ? `${operationalMetrics.punctuality.rate.numerator} de ${operationalMetrics.punctuality.rate.denominator} check-ins` : 'Sin registros' }}</small></article>
            <article><span>Asignaciones pendientes</span><strong>{{ operationalMetrics.assignments?.pending ?? 0 }}</strong><small>{{ operationalMetrics.assignments?.created ?? 0 }} creadas</small></article>
            <article><span>Incidencias abiertas</span><strong>{{ operationalMetrics.incidents?.open ?? 0 }}</strong><small>Abiertas</small></article>
            <article><span>Incidencias críticas</span><strong>{{ operationalMetrics.incidents?.critical ?? 0 }}</strong><small>Requieren atención</small></article>
          </div>
          <p v-else class="crew-metrics-state">Sin registros para el periodo.</p>
        </section>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.crew-workspace {
  --ops-bg: #edf2f8;
  --ops-panel: #fff;
  --ops-ink: #14283f;
  --ops-blue: #315a91;
  --ops-gold: #c6a45e;
  --ops-muted: #64748b;
  --ops-border: #e2e8f0;
  display: grid;
  gap: 10px;
  width: 100%;
  min-width: 0;
  color: var(--ops-ink);
}
.crew-workspace > * { min-width: 0; }
.workspace-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 42px; }
.workspace-head h3 { margin: 0; color: var(--ops-ink); font-size: 22px; font-weight: 650; line-height: 1.2; }
.workspace-head__actions { display: flex; align-items: center; gap: 8px; }
.crew-tool-button, .crew-metrics-button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 36px; padding: 0 11px; border: 1px solid #d6dee8; border-radius: 8px; background: #fff; color: var(--ops-ink); cursor: pointer; font: inherit; font-size: 12px; font-weight: 650; }
.crew-metrics-button { border-color: var(--ops-ink); background: var(--ops-ink); color: #fff; }
.crew-tool-button:disabled { opacity: .65; cursor: wait; }
.crew-tool-button:focus-visible, .crew-metrics-button:focus-visible, .crew-workspace :deep(button:focus-visible), .crew-workspace :deep(input:focus-visible), .crew-workspace :deep(select:focus-visible) { outline: 3px solid rgba(49, 90, 145, .25); outline-offset: 2px; }
.crew-tool-button .is-spinning { display: inline-block; animation: crew-ops-spin .8s linear infinite; }
.crew-refresh-feedback { margin: -5px 0 0; color: var(--ops-muted); font-size: 11px; }
.status-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.signal-card { display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 62px; padding: 8px 11px; border: 1px solid var(--ops-border); border-radius: 9px; background: var(--ops-panel); box-shadow: 0 2px 8px rgba(20, 40, 63, .04); }
.signal-card__icon { display: grid; flex: 0 0 34px; place-items: center; width: 34px; height: 34px; border-radius: 8px; background: #eef3f8; color: var(--ops-blue); font-size: 16px; font-weight: 700; }
.signal-card:nth-child(2) .signal-card__icon { background: #eaf5ef; color: #16855f; }
.signal-card:nth-child(3) .signal-card__icon { background: #fff6e5; color: #9a6b18; }
.signal-card:nth-child(4) .signal-card__icon { background: #fbebeb; color: #bd5252; }
.signal-card__body { display: grid; gap: 2px; min-width: 0; }
.signal-card__body strong { color: var(--ops-ink); font-size: 22px; font-variant-numeric: tabular-nums; line-height: 1; }
.signal-card__body span { color: var(--ops-muted); font-size: 12px; font-weight: 600; }
.tabs-strip { display: flex; width: max-content; max-width: 100%; gap: 4px; padding: 3px; border: 1px solid var(--ops-border); border-radius: 9px; background: #f7f9fc; }
.tab-button { display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 12px; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--ops-muted); cursor: pointer; font: inherit; font-size: 12px; font-weight: 650; }
.tab-button--active { border-color: var(--ops-border); background: #fff; color: var(--ops-ink); }
.tab-button strong { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 10px; background: #edf2f8; color: var(--ops-blue); font-size: 11px; font-variant-numeric: tabular-nums; }
.workspace-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(340px, 400px); align-items: start; gap: 10px; min-width: 0; }
.workspace-grid--assigned { align-items: stretch; }
.crew-detail-backdrop { display: none; }
.crew-metrics-backdrop { position: fixed; z-index: 1700; inset: 0; display: flex; justify-content: flex-end; background: rgba(15, 23, 42, .38); }
.crew-metrics-dialog { display: grid; align-content: start; gap: 14px; width: min(560px, 100vw); height: 100%; overflow: auto; padding: 18px; border-left: 1px solid var(--ops-border); background: #fff; box-shadow: -12px 0 32px rgba(15, 23, 42, .16); }
.crew-metrics-dialog__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--ops-border); }
.crew-metrics-dialog__head .eyebrow { margin: 0 0 3px; color: var(--ops-gold); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.crew-metrics-dialog__head h4 { margin: 0; color: var(--ops-ink); font-size: 19px; }
.crew-dialog-close { flex: 0 0 34px; width: 34px; height: 34px; border: 1px solid var(--ops-border); border-radius: 7px; background: #fff; color: var(--ops-ink); cursor: pointer; font-size: 22px; }
.crew-dialog-close:disabled { opacity: .6; cursor: wait; }
.crew-period-field { display: grid; gap: 5px; max-width: 220px; color: var(--ops-muted); font-size: 12px; font-weight: 650; }
.crew-period-field select { min-height: 38px; padding: 0 9px; border: 1px solid var(--ops-border); border-radius: 7px; background: #fff; color: var(--ops-ink); font: inherit; }
.crew-metrics-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.crew-metrics-grid article { display: grid; align-content: start; gap: 6px; min-height: 82px; padding: 11px 12px; border: 1px solid var(--ops-border); border-radius: 8px; background: #f8fafc; }
.crew-metrics-grid span { color: var(--ops-muted); font-size: 12px; }
.crew-metrics-grid strong { color: var(--ops-ink); font-size: 22px; font-variant-numeric: tabular-nums; }
.crew-metrics-grid small { color: var(--ops-muted); font-size: 11px; }
.crew-metrics-state, .crew-metrics-error { margin: 0; color: var(--ops-muted); font-size: 13px; }
.crew-metrics-error { color: #a33f3f; }
.crew-metrics-error button { min-height: 32px; margin-left: 8px; padding: 0 9px; border: 1px solid var(--ops-border); border-radius: 6px; background: #fff; color: var(--ops-ink); cursor: pointer; }
.crew-workspace :deep(.filters-shell) { display: grid; grid-template-columns: minmax(230px, 1.5fr) repeat(4, minmax(128px, .85fr)) auto; align-items: end; gap: 7px; min-width: 0; padding: 8px; border: 1px solid var(--ops-border); border-radius: 9px; background: #fff; box-shadow: none; }
.crew-workspace :deep(.field) { display: grid; gap: 0; min-width: 0; }
.crew-workspace :deep(.field > span) { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.crew-workspace :deep(.field input), .crew-workspace :deep(.field select), .crew-workspace :deep(.field__control) { box-sizing: border-box; width: 100%; min-width: 0; min-height: 36px; height: 36px; border: 1px solid #d7e0e9; border-radius: 7px; background: #fff; color: var(--ops-ink); font: inherit; font-size: 12px; }
.crew-workspace :deep(.field input) { padding: 0 32px 0 10px; }
.crew-workspace :deep(.field input::placeholder) { color: #748297; }
.crew-workspace :deep(.field select) { padding: 0 9px; }
.crew-workspace :deep(.field__icon) { right: 9px; color: #66778b; }
.crew-workspace :deep(.field__clear) { display: inline-flex; align-items: center; min-height: 34px; padding: 0 5px; border: 0; background: transparent; color: var(--ops-blue); cursor: pointer; font: inherit; font-size: 11px; font-weight: 650; white-space: nowrap; }
.crew-workspace :deep(.field--mobile-more) { display: none; }
.crew-workspace :deep(.tabs-strip) { width: max-content; padding: 3px; border: 1px solid var(--ops-border); border-radius: 9px; background: #f7f9fc; }
.crew-workspace :deep(.table-shell), .crew-workspace :deep(.audit-shell) { display: grid; align-content: start; gap: 8px; min-width: 0; padding: 10px; border: 1px solid var(--ops-border); border-radius: 9px; background: #fff; box-shadow: 0 2px 8px rgba(20, 40, 63, .04); }
.crew-workspace :deep(.table-head) { min-height: 30px; padding: 0 2px; }
.crew-workspace :deep(.table-head .eyebrow) { display: none; }
.crew-workspace :deep(.table-head h4) { color: var(--ops-ink); font-size: 14px; font-weight: 650; }
.crew-workspace :deep(.table-wrap) { max-height: min(720px, calc(100vh - 330px)); overflow: auto; border: 1px solid #edf1f5; border-radius: 7px; }
.crew-workspace :deep(.queue-table) { width: 100%; min-width: 980px; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
.crew-workspace :deep(.queue-table__client-column) { width: 190px; }
.crew-workspace :deep(.queue-table__route-column) { width: 140px; }
.crew-workspace :deep(.queue-table__date-column) { width: 132px; }
.crew-workspace :deep(.queue-table__aircraft-column) { width: 125px; }
.crew-workspace :deep(.queue-table__crew-column) { width: 148px; }
.crew-workspace :deep(.queue-table__state-column) { width: 170px; }
.crew-workspace :deep(.queue-table__action-column) { width: 82px; }
.crew-workspace :deep(.queue-table thead th) { position: sticky; top: 0; z-index: 2; height: 36px; padding: 0 8px; border-bottom: 1px solid var(--ops-border); background: #f7f9fc; color: #5c6d82; font-size: 10px; font-weight: 700; letter-spacing: .02em; text-transform: none; white-space: nowrap; }
.crew-workspace :deep(.queue-table td) { height: 58px; padding: 6px 8px; border-bottom: 1px solid #edf1f5; color: var(--ops-ink); font-size: 12px; vertical-align: middle; }
.crew-workspace :deep(.queue-table tbody tr) { cursor: pointer; }
.crew-workspace :deep(.queue-table tbody tr:hover) { background: #f8fafc; }
.crew-workspace :deep(.queue-table tbody tr.is-selected) { background: #edf3fb; box-shadow: inset 3px 0 0 var(--ops-blue); }
.crew-workspace :deep(.client-cell) { display: block; min-width: 0; }
.crew-workspace :deep(.client-avatar) { display: none; }
.crew-workspace :deep(.table-primary), .crew-workspace :deep(.stack-cell) { display: grid; gap: 2px; min-width: 0; }
.crew-workspace :deep(.table-primary strong), .crew-workspace :deep(.stack-cell strong) { overflow: hidden; color: var(--ops-ink); font-size: 12px; font-weight: 650; text-overflow: ellipsis; white-space: nowrap; }
.crew-workspace :deep(.table-primary span), .crew-workspace :deep(.stack-cell small), .crew-workspace :deep(.table-primary small) { overflow: hidden; color: var(--ops-muted); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
.crew-workspace :deep(.inline-badge) { display: inline-flex; min-height: 22px; max-width: 100%; padding: 3px 7px; border-radius: 6px; font-size: 10px; white-space: normal; }
.crew-workspace :deep(.ops-state-cell) { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; }
.crew-workspace :deep(.detail-link) { color: var(--ops-blue); font-size: 11px; font-weight: 650; white-space: nowrap; }
.crew-workspace :deep(.detail-link:hover) { transform: none; }
.crew-workspace :deep(.empty-state) { padding: 10px; color: var(--ops-muted); font-size: 12px; }
.crew-workspace :deep(.detail-panel) { display: grid; align-content: start; gap: 10px; min-width: 0; box-sizing: border-box; max-height: calc(100vh - 165px); overflow: auto; padding: 12px; border: 1px solid var(--ops-border); border-radius: 10px; background: #fff; box-shadow: 0 4px 14px rgba(20, 40, 63, .06); }
.crew-workspace :deep(.detail-head) { align-items: center; gap: 8px; padding: 0 0 8px; border-bottom: 1px solid #edf1f5; }
.crew-workspace :deep(.detail-head .eyebrow) { margin: 0 0 2px; color: var(--ops-muted); font-size: 10px; letter-spacing: 0; }
.crew-workspace :deep(.detail-head h3) { color: var(--ops-ink); font-size: 18px; }
.crew-workspace :deep(.detail-head__tools) { display: flex; align-items: center; gap: 4px; }
.crew-workspace :deep(.detail-tool) { display: inline-flex; align-items: center; justify-content: center; min-height: 30px; padding: 0 8px; border: 1px solid #d7e0e9; border-radius: 6px; background: #fff; color: var(--ops-blue); cursor: pointer; font: inherit; font-size: 11px; font-weight: 650; white-space: nowrap; }
.crew-workspace :deep(.detail-tool--close) { width: 30px; padding: 0; color: #475569; font-size: 20px; }
.crew-workspace :deep(.status-stack) { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 4px; }
.crew-workspace :deep(.status-chip) { min-height: 22px; padding: 3px 7px; border-radius: 6px; font-size: 10px; }
.crew-workspace :deep(.detail-hero-card) { display: grid; gap: 6px; padding: 9px 10px; border: 1px solid #edf1f5; border-radius: 8px; background: #f8fafc; }
.crew-workspace :deep(.detail-hero-card__route p) { margin: 0; color: var(--ops-ink); font-size: 17px; font-weight: 700; }
.crew-workspace :deep(.detail-hero-card__route small), .crew-workspace :deep(.detail-hero-card__chips) { color: var(--ops-muted); font-size: 11px; }
.crew-workspace :deep(.detail-itinerary) { padding: 8px 9px; border: 1px solid #e7edf3; border-radius: 7px; background: #fff; font-size: 11px; }
.crew-workspace :deep(.detail-itinerary summary) { color: var(--ops-ink); font-weight: 650; cursor: pointer; }
.crew-workspace :deep(.detail-itinerary ol) { display: grid; gap: 7px; margin: 8px 0 0; padding-left: 20px; }
.crew-workspace :deep(.detail-itinerary li) { display: grid; gap: 2px; }
.crew-workspace :deep(.detail-itinerary li small) { color: var(--ops-muted); }
.crew-workspace :deep(.detail-block) { display: grid; gap: 8px; padding: 0; border: 0; background: transparent; }
.crew-workspace :deep(.section-mini-head) { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.crew-workspace :deep(.section-mini-head h4) { margin: 0; color: var(--ops-ink); font-size: 13px; }
.crew-workspace :deep(.section-mini-head p) { display: none; }
.crew-workspace :deep(.workflow-details) { padding: 8px 9px; border: 1px solid #e7edf3; border-radius: 7px; background: #fff; }
.crew-workspace :deep(.workflow-details summary) { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--ops-ink); cursor: pointer; font-size: 11px; font-weight: 650; }
.crew-workspace :deep(.workflow-details summary span) { color: var(--ops-blue); font-weight: 600; text-align: right; }
.crew-workspace :deep(.workflow-details[open] .timeline) { margin-top: 9px; }
.crew-workspace :deep(.timeline) { display: flex; gap: 5px; overflow-x: auto; padding: 1px 0 3px; }
.crew-workspace :deep(.timeline__item) { flex: 0 0 68px; gap: 4px; }
.crew-workspace :deep(.timeline__item span) { display: grid; place-items: center; width: 23px; height: 23px; border: 1px solid #d7e0e9; border-radius: 50%; background: #eef1f5; color: #64748b; font-size: 11px; }
.crew-workspace :deep(.timeline__item strong) { color: var(--ops-muted); font-size: 9px; line-height: 1.2; }
.crew-workspace :deep(.timeline__item--done span) { border-color: #16855f; background: #eaf5ef; color: #16855f; }
.crew-workspace :deep(.timeline__item[data-state='current'] span) { border-color: var(--ops-blue); background: #eaf0f8; color: var(--ops-blue); }
.crew-workspace :deep(.timeline__item--attention span) { border-color: #bd882d; background: #fbf3e1; color: #976a1e; }
.crew-workspace :deep(.detail-kpi-grid) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0; border-top: 1px solid #edf1f5; }
.crew-workspace :deep(.detail-kpi-card) { display: grid; align-content: start; gap: 3px; min-width: 0; padding: 8px 5px; border: 0; border-bottom: 1px solid #edf1f5; border-radius: 0; background: transparent; }
.crew-workspace :deep(.detail-kpi-card span) { color: var(--ops-muted); font-size: 10px; }
.crew-workspace :deep(.detail-kpi-card strong) { overflow: hidden; color: var(--ops-ink); font-size: 12px; font-weight: 600; text-overflow: ellipsis; }
.crew-workspace :deep(.detail-kpi-card small) { color: var(--ops-muted); font-size: 10px; }
.crew-workspace :deep(.form-grid) { display: grid; grid-template-columns: 1fr; gap: 8px; }
.crew-workspace :deep(.field) { display: grid; gap: 4px; min-width: 0; }
.crew-workspace :deep(.field > span) { position: static; width: auto; height: auto; margin: 0; overflow: visible; clip: auto; color: var(--ops-muted); font-size: 11px; font-weight: 650; }
.crew-workspace :deep(.field input), .crew-workspace :deep(.field select), .crew-workspace :deep(.field textarea) { box-sizing: border-box; width: 100%; min-width: 0; min-height: 36px; padding: 7px 9px; border: 1px solid #d7e0e9; border-radius: 7px; background: #fff; color: var(--ops-ink); font: inherit; font-size: 12px; }
.crew-workspace :deep(.field textarea) { min-height: 58px; resize: vertical; }
.crew-workspace :deep(.detail-actions) { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 7px; padding-top: 8px; border-top: 1px solid #edf1f5; }
.crew-workspace :deep(.detail-actions button) { min-height: 36px; padding: 0 10px; border-radius: 7px; font-size: 12px; }
.crew-workspace :deep(.detail-actions .secondary-action) { border: 1px solid #d7e0e9; background: #fff; color: var(--ops-ink); }
.crew-workspace :deep(.detail-actions .primary-action) { border: 1px solid var(--ops-blue); background: var(--ops-blue); color: #fff; }
.crew-workspace :deep(.availability-card), .crew-workspace :deep(.success-card) { padding: 8px 9px; border-radius: 7px; font-size: 11px; }
.crew-workspace :deep(.inline-error) { margin: 0; color: #a33f3f; font-size: 11px; }
.crew-metrics-backdrop .crew-metrics-dialog { max-width: 560px; }
@keyframes crew-ops-spin { to { transform: rotate(360deg); } }
@media (max-width: 1400px) {
  .workspace-grid { grid-template-columns: minmax(0, 1fr); }
  .crew-detail-backdrop { position: fixed; z-index: 1490; inset: 60px 0 0; display: block; background: rgba(15, 23, 42, .32); }
  .workspace-grid :deep(.detail-panel) { position: fixed; z-index: 1500; top: 64px; right: 0; bottom: 0; width: min(420px, calc(100vw - 24px)); max-height: none; border-radius: 10px 0 0 0; box-shadow: -10px 0 28px rgba(15, 23, 42, .16); }
}
@media (max-width: 1100px) {
  .crew-workspace :deep(.filters-shell) { grid-template-columns: minmax(190px, 1.4fr) repeat(4, minmax(112px, 1fr)) auto; }
}
@media (max-width: 900px) {
  .crew-workspace { gap: 8px; }
  .workspace-head { align-items: flex-start; }
  .workspace-head h3 { font-size: 19px; }
  .workspace-head__actions { flex: 0 0 auto; gap: 5px; }
  .crew-tool-button, .crew-metrics-button { min-height: 34px; padding: 0 8px; font-size: 11px; }
  .status-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  .signal-card { min-height: 54px; padding: 6px 8px; gap: 7px; }
  .signal-card__icon { flex-basis: 28px; width: 28px; height: 28px; font-size: 13px; }
  .signal-card__body strong { font-size: 18px; }
  .signal-card__body span { font-size: 11px; }
  .crew-workspace :deep(.filters-shell) { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .crew-workspace :deep(.field--search) { grid-column: 1 / -1; }
  .crew-workspace :deep(.field--base), .crew-workspace :deep(.field--provider) { display: none; }
  .crew-workspace :deep(.field--mobile-more) { display: block; grid-column: 1 / -1; }
  .crew-workspace :deep(.field--mobile-more summary) { display: flex; align-items: center; justify-content: space-between; min-height: 36px; padding: 0 10px; border: 1px solid #d7e0e9; border-radius: 7px; color: var(--ops-ink); cursor: pointer; font-size: 12px; font-weight: 600; list-style: none; }
  .crew-workspace :deep(.filters-secondary) { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; padding-top: 6px; }
  .crew-workspace :deep(.field--mobile-more .field) { display: grid; }
  .crew-workspace :deep(.field--mobile-more .field > span) { position: static; width: auto; height: auto; margin: 0; overflow: visible; clip: auto; font-size: 10px; }
  .crew-workspace :deep(.field--mobile-more select) { min-height: 36px; height: 36px; }
  .crew-workspace :deep(.field--clear) { justify-self: end; }
  .workspace-grid :deep(.detail-panel) { top: 0; width: min(420px, calc(100vw - 18px)); border-radius: 10px 0 0 0; }
}
@media (max-width: 520px) {
  .workspace-head { flex-wrap: wrap; }
  .workspace-head__actions { width: 100%; justify-content: flex-end; }
  .workspace-grid :deep(.detail-panel) { box-sizing: border-box; right: 0; left: 0; width: 100vw; max-width: 100vw; border-radius: 0; }
  .crew-workspace :deep(.detail-head) { position: relative; display: block; width: 100%; min-width: 0; box-sizing: border-box; padding-right: 108px; }
  .crew-workspace :deep(.detail-head > div:first-child) { min-width: 0; }
  .crew-workspace :deep(.detail-head .status-stack) { justify-content: flex-start; min-width: 0; max-width: 100%; margin-top: 7px; }
  .crew-workspace :deep(.detail-head .status-chip) { max-width: 100%; overflow-wrap: anywhere; }
  .crew-workspace :deep(.detail-head__tools) { position: absolute; top: 0; right: 0; }
  .crew-workspace :deep(.detail-kpi-grid) { width: 100%; min-width: 0; }
  .crew-workspace :deep(.detail-kpi-card) { min-width: 0; }
  .crew-workspace :deep(.detail-kpi-card span) { overflow-wrap: anywhere; }
  .crew-workspace :deep(.detail-kpi-card strong) { overflow: visible; text-overflow: clip; white-space: normal; overflow-wrap: anywhere; }
  .crew-workspace :deep(.table-wrap) { max-height: min(600px, calc(100vh - 320px)); }
  .crew-workspace :deep(.queue-table) { min-width: 980px; }
  .crew-metrics-dialog { padding: 14px; }
  .crew-metrics-grid { grid-template-columns: 1fr; }
}
</style>
