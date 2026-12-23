<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import PublicationInventory from '../../empty-legs/bookings/PublicationInventory.vue'
import EmptyLegActions from './EmptyLegActions.vue'
import EmptyLegForm from './EmptyLegForm.vue'
import { createEmptyLegIdempotencyKey, emptyLegApi, errorMessage } from './emptyLegApi'
import { airportLabel, dateLabel, money, statusLabels } from './emptyLegFields'
import { inventorySummary } from '../../admin/empty-legs/adminEmptyLegDisplay'
import './emptyLegPortal.css'

const route = useRoute()
const router = useRouter()
const listRoute = { name: 'operator-empty-legs', params: { id: '', mode: '' } }
const newRoute = { name: 'operator-empty-legs', params: { id: 'nuevo', mode: '' } }
const detailRoute = (id) => ({ name: 'operator-empty-legs', params: { id, mode: '' } })
const id = computed(() => String(route.params.id || ''))
const mode = computed(() => String(route.params.mode || ''))
const page = computed(() =>
  /^[1-9]\d{0,7}$/.test(route.query.page || '') ? Number(route.query.page) : 1,
)
const listStatuses = [
  'all',
  'draft',
  'published',
  'paused',
  'cancelled',
  'expired',
  'completed',
  'archived',
  'deleted',
]
const statusFilter = computed(() =>
  listStatuses.includes(route.query.status) ? route.query.status : 'all',
)
const isList = computed(() => !id.value && !mode.value)
const isNew = computed(() => id.value === 'nuevo' && !mode.value)
const editing = computed(() => mode.value === 'editar')
const loading = ref(true)
const busy = ref(false)
const loadError = ref('')
const saveError = ref('')
const fieldErrors = ref({})
const notice = ref(null)
let testCreateAttempt = null
const listing = ref(null)
const leg = ref(null)
const fleet = ref([])
const testInventory = ref(null)
const providerCapabilities = ref(null)
const zones = ref(new Map())
const timezones = ref([])
const timezonesUnavailable = ref(false)
const timezonesLoading = ref(false)
const retry = ref(0)
const cancelDialog = ref(null)
const cancelLeg = ref(null)
const reason = ref('')
const cancelError = ref('')
const archiveDialog = ref(null)
const archiveTarget = ref(null)
const archiveAction = ref('archive')
const archiveError = ref('')
const permanentDeleteDialog = ref(null)
const permanentDeleteTarget = ref(null)
const permanentDeleteConfirmation = ref('')
const permanentDeleteError = ref('')
const uncertainCreation = ref(false)
const archiveRefreshError = ref('')
let archiveRefreshTimer

async function retryTimezoneCatalog() {
  timezonesLoading.value = true
  timezonesUnavailable.value = false
  try {
    timezones.value = await emptyLegApi.timezones()
  } catch {
    timezonesUnavailable.value = true
  } finally {
    timezonesLoading.value = false
  }
}

async function refreshArchivedActions() {
  if (!isList.value || statusFilter.value !== 'archived') return
  try {
    const updated = await emptyLegApi.list(page.value, 'archived')
    listing.value = updated
    archiveRefreshError.value = ''
  } catch (error) {
    archiveRefreshError.value = errorMessage(error)
  }
}

watch(
  [isList, statusFilter, page],
  ([list, status], _, onCleanup) => {
    clearTimeout(archiveRefreshTimer)
    archiveRefreshError.value = ''
    let remaining = 3
    const schedule = () => {
      archiveRefreshTimer = setTimeout(async () => {
        await refreshArchivedActions()
        remaining -= 1
        if (remaining > 0) schedule()
      }, 20_000)
    }
    if (list && status === 'archived') schedule()
    onCleanup(() => clearTimeout(archiveRefreshTimer))
  },
  { immediate: true },
)

watch(
  [id, mode, page, statusFilter, retry],
  async (_, __, onCleanup) => {
    let current = true
    onCleanup(() => {
      current = false
    })
    loading.value = true
    loadError.value = ''
    saveError.value = ''
    fieldErrors.value = {}
    listing.value = null
    leg.value = null
    testInventory.value = null
    providerCapabilities.value = null
    uncertainCreation.value = false
    try {
      if (isList.value) {
        const result = await emptyLegApi.list(page.value, statusFilter.value)
        if (current) listing.value = result
        return
      }
      if (
        !isNew.value &&
        (!/^[1-9]\d*$/.test(id.value) || !Number.isSafeInteger(Number(id.value)))
      ) {
        loadError.value = 'El identificador de Empty Leg no es válido.'
        return
      }

      const record = isNew.value ? null : await emptyLegApi.detail(id.value)
      if (!current) return
      leg.value = record
      const editable =
        isNew.value || (editing.value && record.publication.allowed_actions?.includes('edit'))
      if (editable) {
        timezonesLoading.value = true
        timezonesUnavailable.value = false
        const timezoneCatalogRequest = emptyLegApi
          .timezones()
          .then((catalog) => {
            if (current) timezones.value = catalog
          })
          .catch(() => {
            if (current) timezonesUnavailable.value = true
          })
          .finally(() => {
            if (current) timezonesLoading.value = false
          })
        // Laravel resolves independent scope entitlements first. The frontend only loads
        // the inventories allowed for this authenticated provider.
        let authorizedTestInventory = null
        let ownedFleet = []
        const resolvedCapabilities = await emptyLegApi.providerCapabilities()
        const allowedScopes = Array.isArray(resolvedCapabilities?.allowed_scopes)
          ? resolvedCapabilities.allowed_scopes
          : []
        const requiredScope = record
          ? record.is_test === true ? 'test' : 'live'
          : null
        if (requiredScope) {
          if (!allowedScopes.includes(requiredScope)) throw Object.assign(new Error('El proveedor no está autorizado para el ámbito persistido de esta publicación.'), { status: 403 })
          if (requiredScope === 'test') authorizedTestInventory = await emptyLegApi.testInventory()
          else ownedFleet = await emptyLegApi.fleet()
        } else {
          const inventoryRequests = []
          if (allowedScopes.includes('test')) inventoryRequests.push(emptyLegApi.testInventory().then((value) => { authorizedTestInventory = value }))
          if (allowedScopes.includes('live')) inventoryRequests.push(emptyLegApi.fleet().then((value) => { ownedFleet = value }))
          await Promise.all(inventoryRequests)
        }
        const airportZones = await emptyLegApi.airportZones().catch(() => null)
        if (current) {
          fleet.value = ownedFleet
          zones.value = airportZones || new Map()
          testInventory.value = authorizedTestInventory
          providerCapabilities.value = resolvedCapabilities
        }
        void timezoneCatalogRequest
      }
    } catch (error) {
      if (current) {
        loadError.value = Number(error?.status) === 404
          ? 'La autorización o el inventario TEST ya no está disponible en Laravel.'
          : errorMessage(error)
      }
    } finally {
      if (current) {
        loading.value = false
      }
    }
  },
  { immediate: true },
)

const showForm = computed(
  () => isNew.value || (editing.value && leg.value?.publication.allowed_actions?.includes('edit')),
)
const bookingRoute = (id) => ({
  name: 'operator-empty-leg-bookings',
  params: { id },
  query: page.value > 1 ? { publication_page: page.value } : {},
})
const financeRouteFor = (id) => ({
  name: 'operator-empty-leg-finances',
  params: { id },
  query: page.value > 1 ? { page: 1, publication_page: page.value } : {},
})
const operationsRoute = (id) => ({
  path: '/operador/empty-legs/operacion',
  query: id ? { empty_leg_id: id } : {},
})
const isDetail = computed(() => !isList.value && !isNew.value && !showForm.value)
const heading = computed(() =>
  isList.value
    ? 'Mis Empty Legs'
    : isNew.value
      ? 'Nuevo Empty Leg'
      : showForm.value
        ? 'Editar Empty Leg'
        : 'Detalle del Empty Leg',
)
const pageCounts = computed(() => {
  const counts = new Map()
  for (const item of listing.value?.data || []) {
    const status = item.publication.display_status || item.publication.status
    counts.set(status, (counts.get(status) || 0) + 1)
  }
  return counts
})
const financialScopeLabel = (item) => {
  if (item?.is_test === true || item?.financial_scope === 'test') return 'TEST'
  if (item?.is_test === false || item?.financial_scope === 'live') return 'LIVE'
  return 'Ámbito no confirmado'
}

const emptyListingMessage = computed(() => {
  const messages = {
    archived: 'No tienes vuelos archivados.',
    published: 'Todavía no tienes vuelos publicados.',
    deleted: 'No hay borradores eliminados para consultar.',
  }
  if (page.value > 1) return 'Esta página no tiene vuelos. Prueba con la página anterior.'
  return messages[statusFilter.value] || 'Todavía no tienes vuelos en esta categoría.'
})

function clearFeedback() {
  notice.value = null
  saveError.value = ''
  fieldErrors.value = {}
}

function specificEmptyLegError(error) {
  const code = `${error?.payload?.code || ''} ${error?.payload?.message || ''} ${error?.message || ''}`
  if (/EMPTY_LEG_TEST_AUTO_INVENTORY_DISABLED/.test(code)) return 'La función de inventario automático TEST está deshabilitada en Laravel.'
  if (/EMPTY_LEG_TEST_PROVIDER_NOT_AUTHORIZED/.test(code)) return 'El proveedor no tiene autorización TEST vigente en Laravel.'
  if (/EMPTY_LEG_TEST_AIRCRAFT_REFERENCE_NOT_AUTHORIZED|aircraft_reference/.test(code)) return 'La referencia técnica TEST no está autorizada por Laravel.'
  if (/IDEMPOTENCY_KEY_REUSED/.test(code)) return 'Conflicto de idempotencia: la misma clave se usó con otro escenario. Cambia el escenario para iniciar una operación nueva.'
  return errorMessage(error)
}

async function save(fields, publish) {
  if (busy.value || (uncertainCreation.value && !testCreateAttempt)) return
  busy.value = true
  clearFeedback()
  const existingId = leg.value?.id
  const path = route.fullPath
  try {
    let requestOptions = {}
    if (!existingId && fields.aircraft_reference_id) {
      const fingerprint = JSON.stringify(fields)
      if (!testCreateAttempt || testCreateAttempt.fingerprint !== fingerprint) {
        testCreateAttempt = { fingerprint, key: createEmptyLegIdempotencyKey() }
      }
      requestOptions = { headers: { 'Idempotency-Key': testCreateAttempt.key } }
    }
    let saved = Object.keys(requestOptions).length
      ? await emptyLegApi.save(fields, existingId, requestOptions)
      : await emptyLegApi.save(fields, existingId)
    testCreateAttempt = null
    if (route.fullPath !== path) return
    const financialScope = saved.financial_scope || (saved.is_test === true ? 'test' : saved.is_test === false ? 'live' : undefined)
    if (publish) {
      try {
        saved = await emptyLegApi.transition(saved.id, 'publish')
        if (financialScope) saved = { ...saved, financial_scope: financialScope, is_test: financialScope === 'test' }
        if (route.fullPath === path) notice.value = { id: saved.id, text: 'Empty Leg publicado.' }
      } catch (error) {
        if (route.fullPath === path)
          notice.value = {
            id: saved.id,
            error: true,
            text: `El borrador se guardó, pero la publicación falló. ${specificEmptyLegError(error)}`,
          }
      }
    } else {
      notice.value = { id: saved.id, text: 'Empty Leg guardado.' }
    }
    if (route.fullPath === path) {
      await router.replace(detailRoute(saved.id))
    }
  } catch (error) {
    if (route.fullPath !== path) return
    fieldErrors.value = error.payload?.errors || {}
    const uncertain = !existingId && (!error.status || error.status >= 500)
    uncertainCreation.value = uncertain && !testCreateAttempt
    saveError.value = uncertain
      ? testCreateAttempt
        ? `${specificEmptyLegError(error)} Puedes reintentar; se conservará la misma clave de idempotencia.`
        : `${specificEmptyLegError(error)} Consulta el listado antes de reintentar la misma operación.`
      : specificEmptyLegError(error)
  } finally {
    busy.value = false
  }
}

async function transition(item, action, cancellationReason) {
  if (busy.value) return
  busy.value = true
  clearFeedback()
  cancelError.value = ''
  const path = route.fullPath
  try {
    const updated = await emptyLegApi.transition(item.id, action, cancellationReason)
    if (route.fullPath !== path) return
    if (leg.value?.id === updated.id) leg.value = updated
    if (listing.value)
      listing.value.data = listing.value.data.map((row) => (row.id === updated.id ? updated : row))
    notice.value = {
      id: updated.id,
      text: `Estado actualizado: ${statusLabels[updated.publication.status]}.`,
    }
    if (action === 'cancel') cancelDialog.value?.close()
  } catch (error) {
    if (route.fullPath !== path) return
    if (action === 'cancel')
      cancelError.value = error.payload?.errors?.reason?.[0] || errorMessage(error)
    else saveError.value = errorMessage(error)
  } finally {
    busy.value = false
  }
}

async function archiveOperation(action) {
  if (busy.value || !archiveTarget.value) return
  busy.value = true
  archiveError.value = ''
  const item = archiveTarget.value
  const path = route.fullPath
  try {
    if (action === 'archive') {
      const updated = await emptyLegApi.archive(item.id)
      if (route.fullPath !== path) return
      if (leg.value?.id === updated.id) leg.value = updated
      notice.value = { id: updated.id, text: `Empty Leg #${updated.id} archivado.` }
      if (isList.value) retry.value++
    } else {
      await emptyLegApi.deleteDraft(item.id)
      if (route.fullPath !== path) return
      notice.value = {
        id: item.id,
        text: `Borrador #${item.id} eliminado del portal. El historial se conservó.`,
      }
      if (isList.value) retry.value++
      else await router.replace(pagination(1))
    }
    archiveDialog.value?.close()
  } catch (error) {
    if (route.fullPath === path) archiveError.value = errorMessage(error)
  } finally {
    busy.value = false
  }
}

async function permanentlyDelete() {
  if (
    busy.value ||
    !permanentDeleteTarget.value ||
    permanentDeleteConfirmation.value !== 'ELIMINAR'
  )
    return
  busy.value = true
  permanentDeleteError.value = ''
  const item = permanentDeleteTarget.value
  const path = route.fullPath
  try {
    await emptyLegApi.permanentlyDelete(item.id, permanentDeleteConfirmation.value)
    if (route.fullPath !== path) return
    notice.value = { id: item.id, text: `Vuelo #${item.id} eliminado definitivamente.` }
    permanentDeleteDialog.value?.close()

    if (isList.value) {
      if (page.value > 1 && listing.value?.data?.length === 1) {
        await router.replace(pagination(page.value - 1))
      } else {
        retry.value++
      }
    } else {
      await router.replace(pagination(1))
    }
  } catch (error) {
    if (route.fullPath === path) permanentDeleteError.value = errorMessage(error)
  } finally {
    busy.value = false
  }
}

async function restoreArchived(item) {
  if (busy.value) return
  busy.value = true
  clearFeedback()
  const path = route.fullPath
  try {
    const updated = await emptyLegApi.restore(item.id)
    if (route.fullPath !== path) return
    if (leg.value?.id === updated.id) leg.value = updated
    notice.value = { id: updated.id, text: `Empty Leg #${updated.id} restaurado sin publicarlo.` }
    if (isList.value) {
      const next = { ...listRoute, query: {} }
      await router.replace(next)
      retry.value++
    }
  } catch (error) {
    if (route.fullPath === path) saveError.value = errorMessage(error)
  } finally {
    busy.value = false
  }
}

function requestAction(item, action) {
  if (busy.value) return
  if (action === 'force_delete') {
    permanentDeleteTarget.value = item
    permanentDeleteConfirmation.value = ''
    permanentDeleteError.value = ''
    permanentDeleteDialog.value.showModal()
    return
  }
  if (action === 'archive' || action === 'delete') {
    archiveTarget.value = item
    archiveAction.value = action
    archiveError.value = ''
    archiveDialog.value.showModal()
    return
  }
  if (action === 'restore') return restoreArchived(item)
  if (action !== 'cancel') {
    return transition(item, action)
  }
  cancelLeg.value = item
  reason.value = ''
  cancelError.value = ''
  cancelDialog.value.showModal()
}

function confirmCancel() {
  const value = reason.value.trim()
  if (!value || value.length > 500) {
    cancelError.value = 'Indica un motivo de 1 a 500 caracteres.'
    return
  }
  return transition(cancelLeg.value, 'cancel', value)
}

function pagination(targetPage) {
  const query = targetPage === 1 ? {} : { page: targetPage }
  if (statusFilter.value !== 'all') query.status = statusFilter.value
  return { ...listRoute, query }
}

function changeStatus(event) {
  const status = event.target.value
  router.push({ ...listRoute, query: status === 'all' ? {} : { status } })
}
</script>

<template>
  <section class="el-portal" :class="{ 'el-portal-detail': isDetail }" :aria-busy="loading || busy">
    <header class="el-header">
      <div>
        <nav v-if="!isList" class="el-breadcrumbs" aria-label="Ruta de navegación">
          <RouterLink :to="pagination(page)">Empty Legs</RouterLink>
          <span v-if="!isList" aria-hidden="true">/</span>
          <span v-if="!isList">{{ isNew ? 'Nueva publicación' : `Vuelo #${id}` }}</span>
        </nav>
        <h1>{{ heading }}</h1>
      </div>
      <nav v-if="isList" class="el-tabs" aria-label="Secciones Empty Legs">
        <RouterLink to="/operador/empty-legs/finanzas">Finanzas</RouterLink>
        <RouterLink :to="operationsRoute()">Operaciones</RouterLink>
        <RouterLink v-if="listing" class="el-primary" :to="newRoute">Nuevo Empty Leg</RouterLink>
      </nav>
    </header>

    <p v-if="loading" role="status">Cargando…</p>
    <div v-else-if="loadError" class="el-panel">
      <p class="el-error" role="alert">{{ loadError }}</p>
      <button type="button" @click="retry++">Volver a intentar</button>
    </div>

    <template v-else>
      <p v-if="saveError" class="el-error" role="alert">{{ saveError }}</p>
      <p
        v-if="notice && (isList || leg?.id === notice.id)"
        :class="{ 'el-error': notice.error }"
        :role="notice.error ? 'alert' : 'status'"
      >
        {{ notice.text }}
      </p>

      <section v-if="isList && listing" class="el-panel">
        <div class="el-section-heading">
          <label class="el-filter"
            >Filtrar publicaciones
            <select
              :value="statusFilter"
              aria-label="Filtrar Empty Legs por estado"
              @change="changeStatus"
            >
              <option value="all">Todos</option>
              <option value="draft">Borradores</option>
              <option value="published">Publicados</option>
              <option value="paused">Pausados</option>
              <option value="cancelled">Cancelados</option>
              <option value="expired">Vencidos</option>
              <option value="completed">Completados</option>
              <option value="archived">Archivados</option>
              <option value="deleted">Borradores eliminados</option>
            </select>
          </label>
          <span v-if="listing.data.length" class="el-page-note"
            >{{ listing.data.length }} en esta página</span
          >
          <button
            v-if="statusFilter === 'archived'"
            type="button"
            class="el-refresh-actions"
            :disabled="busy"
            @click="refreshArchivedActions"
          >
            Actualizar acciones
          </button>
          <div v-if="listing.data.length" class="el-counts" aria-label="Estados de esta página">
            <span v-for="[status, count] in pageCounts" :key="status"
              >{{ statusLabels[status] || status }} {{ count }}</span
            >
          </div>
        </div>
        <small
          v-if="statusFilter === 'archived' && archiveRefreshError"
          class="el-error"
          role="status"
        >
          No se pudieron actualizar las acciones: {{ archiveRefreshError }}
        </small>
        <p v-if="!listing.data.length" role="status">
          {{ emptyListingMessage }}
        </p>
        <template v-else>
          <div
            class="el-table-scroll"
            tabindex="0"
            role="region"
            aria-label="Listado de Empty Legs"
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Vuelo</th>
                  <th scope="col">Salida y llegada</th>
                  <th scope="col">Oferta</th>
                  <th scope="col">Publicación</th>
                  <th scope="col">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in listing.data" :key="item.id">
                  <td>
                    <strong
                      >{{ airportLabel(item.origin_airport) }} →
                      {{ airportLabel(item.destination_airport) }}</strong
                    ><small>{{ item.aircraft.model }} · #{{ item.id }}</small>
                    <span
                      class="el-scope-badge"
                      :class="{ 'el-scope-badge--test': financialScopeLabel(item) === 'TEST' }"
                      >{{ financialScopeLabel(item) }}</span
                    >
                  </td>
                  <td>
                    {{ dateLabel(item.departure_at, item.origin_airport.timezone, 'shortOffset')
                    }}<small>{{
                      dateLabel(item.arrival_at, item.destination_airport.timezone, 'shortOffset')
                    }}</small>
                  </td>
                  <td>
                    {{ money(item.publication.price_per_seat_minor, item.publication.currency) }} /
                    asiento
                    <small
                      >{{ item.publication.offered_seats }} ofrecidos ·
                      {{ item.publication.deposit_percent }}% anticipo</small
                    >
                    <small>{{ inventorySummary(item.publication) }}</small>
                  </td>
                  <td>
                    <strong>{{
                      statusLabels[item.publication.display_status || item.publication.status] ||
                      item.publication.status
                    }}</strong>
                    <small
                      >Cierre
                      {{
                        dateLabel(
                          item.publication.booking_deadline_at,
                          item.origin_airport.timezone,
                          'shortOffset',
                        )
                      }}</small
                    >
                  </td>
                  <td>
                    <div class="el-list-actions">
                      <div class="el-related-actions">
                        <RouterLink :to="bookingRoute(item.id)">▤ Reservaciones</RouterLink>
                        <RouterLink :to="financeRouteFor(item.id)">＄ Finanzas</RouterLink>
                      </div>
                      <EmptyLegActions
                        :list-page="page"
                        :leg="item"
                        :busy="busy"
                        show-detail
                        @action="requestAction"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
        <nav
          v-if="listing.last_page > 1 || page > 1"
          class="el-actions el-pagination"
          aria-label="Páginas de Empty Legs"
        >
          <RouterLink v-if="page > 1" :to="pagination(page - 1)">Anterior</RouterLink>
          <span>Página {{ page }} de {{ listing.last_page }}</span>
          <RouterLink v-if="page < listing.last_page" :to="pagination(page + 1)"
            >Siguiente</RouterLink
          >
        </nav>
      </section>

      <section v-else-if="showForm" class="el-panel">
        <p v-if="timezonesUnavailable" class="el-muted">
          No se pudo cargar el catálogo dinámico de zonas horarias.
          <button type="button" class="el-page-note" @click="retryTimezoneCatalog">
            Reintentar
          </button>
        </p>
        <EmptyLegForm
          :key="leg?.id || 'new'"
          :leg="leg"
          :fleet="fleet"
          :zones="zones"
          :timezones="timezones"
          :timezones-loading="timezonesLoading"
          :timezones-unavailable="timezonesUnavailable"
          :test-inventory="testInventory"
          :provider-capabilities="providerCapabilities"
          :busy="busy || (uncertainCreation && !testCreateAttempt)"
          :errors="fieldErrors"
          @save="save"
        />
      </section>

      <section v-else-if="leg" class="el-panel el-flight-detail">
        <p v-if="editing" role="alert" class="el-error">
          Solo se pueden editar borradores o publicaciones pausadas.
        </p>
        <section class="el-flight" aria-label="Ruta y horarios del vuelo">
          <header>
            <h2>
              {{ leg.aircraft.model }}
              <small v-if="leg.aircraft.registration">{{ leg.aircraft.registration }}</small>
              <span
                class="el-scope-badge"
                :class="{ 'el-scope-badge--test': financialScopeLabel(leg) === 'TEST' }"
                >{{ financialScopeLabel(leg) }}</span
              >
            </h2>
            <span class="el-badge">{{
              statusLabels[leg.publication.display_status || leg.publication.status] ||
              leg.publication.status
            }}</span>
          </header>
          <div class="el-flight-route">
            <div>
              <span>Origen · Salida</span>
              <strong>{{ leg.origin_airport.icao || airportLabel(leg.origin_airport) }}</strong>
              <small>{{ leg.origin_airport.city || leg.origin_airport.name }}</small>
              <small>{{
                dateLabel(leg.departure_at, leg.origin_airport.timezone, 'shortOffset')
              }}</small>
            </div>
            <span aria-hidden="true">→</span>
            <div>
              <span>Destino · Llegada</span>
              <strong>{{
                leg.destination_airport.icao || airportLabel(leg.destination_airport)
              }}</strong>
              <small>{{ leg.destination_airport.city || leg.destination_airport.name }}</small>
              <small>{{
                dateLabel(leg.arrival_at, leg.destination_airport.timezone, 'shortOffset')
              }}</small>
            </div>
          </div>
        </section>
        <dl class="el-summary el-flight-metrics">
          <div>
            <dt>Precio por asiento</dt>
            <dd>{{ money(leg.publication.price_per_seat_minor, leg.publication.currency) }}</dd>
          </div>
          <div>
            <dt>Anticipo</dt>
            <dd>{{ leg.publication.deposit_percent }}%</dd>
          </div>
          <div>
            <dt>Cierre de reservación</dt>
            <dd>
              {{
                dateLabel(
                  leg.publication.booking_deadline_at,
                  leg.origin_airport.timezone,
                  'shortOffset',
                )
              }}
            </dd>
          </div>
        </dl>
        <PublicationInventory :publication="leg.publication" compact />
        <EmptyLegActions :leg="leg" :busy="busy" compact @action="requestAction">
          <template #primary>
            <RouterLink :to="bookingRoute(leg.id)">Reservaciones</RouterLink>
            <RouterLink :to="financeRouteFor(leg.id)">Finanzas</RouterLink>
            <RouterLink :to="operationsRoute(leg.id)">Operaciones</RouterLink>
          </template>
          <template #additional>
            <button type="button" :disabled="busy" @click="retry++">Actualizar publicación</button>
          </template>
        </EmptyLegActions>
        <details class="el-flight-history">
          <summary>Historial de la publicación</summary>
          <dl class="el-grid el-summary">
            <div>
              <dt>Publicación</dt>
              <dd>
                {{
                  dateLabel(
                    leg.publication.published_at,
                    leg.origin_airport.timezone,
                    'shortOffset',
                  )
                }}
              </dd>
            </div>
            <div v-if="leg.publication.cancelled_at">
              <dt>Cancelación</dt>
              <dd>
                {{
                  dateLabel(
                    leg.publication.cancelled_at,
                    leg.origin_airport.timezone,
                    'shortOffset',
                  )
                }}
              </dd>
            </div>
            <div v-if="leg.publication.archived_at">
              <dt>Archivo</dt>
              <dd>
                {{
                  dateLabel(leg.publication.archived_at, leg.origin_airport.timezone, 'shortOffset')
                }}
              </dd>
            </div>
            <div v-if="leg.publication.cancellation_reason">
              <dt>Motivo de cancelación</dt>
              <dd>{{ leg.publication.cancellation_reason }}</dd>
            </div>
          </dl>
          <RouterLink :to="operationsRoute(leg.id)">Ver historial operativo</RouterLink>
        </details>
      </section>
    </template>

    <dialog
      ref="cancelDialog"
      class="el-dialog"
      aria-labelledby="el-cancel-title"
      @cancel="busy && $event.preventDefault()"
    >
      <form @submit.prevent="confirmCancel">
        <h2 id="el-cancel-title">Cancelar Empty Leg #{{ cancelLeg?.id }}</h2>
        <p>La cancelación es definitiva.</p>
        <label
          >Motivo de cancelación
          <textarea
            v-model="reason"
            name="reason"
            maxlength="500"
            rows="4"
            autofocus
            :disabled="busy"
          ></textarea>
        </label>
        <p v-if="cancelError" class="el-error" role="alert">{{ cancelError }}</p>
        <div class="el-actions">
          <button type="button" :disabled="busy" @click="cancelDialog.close()">Volver</button>
          <button class="el-danger" type="submit" :disabled="busy">Confirmar cancelación</button>
        </div>
      </form>
    </dialog>
    <dialog
      ref="archiveDialog"
      class="el-dialog"
      aria-labelledby="el-archive-title"
      @cancel="busy && $event.preventDefault()"
    >
      <form @submit.prevent="archiveOperation(archiveAction)">
        <h2 id="el-archive-title">
          {{
            archiveAction === 'archive'
              ? '¿Deseas archivar este Empty Leg?'
              : '¿Eliminar este borrador?'
          }}
        </h2>
        <p v-if="archiveAction === 'archive'">
          La publicación dejará de aparecer en el listado principal. Su historial de reservaciones y
          movimientos financieros permanecerá disponible.
        </p>
        <p v-else>
          Se ocultará este borrador. El registro permanecerá conservado en el historial
          administrativo.
        </p>
        <p v-if="archiveError" class="el-error" role="alert">{{ archiveError }}</p>
        <div class="el-actions">
          <button type="button" :disabled="busy" @click="archiveDialog.close()">Volver</button>
          <button
            :class="archiveAction === 'archive' ? 'el-primary' : 'el-danger'"
            type="submit"
            :disabled="busy"
          >
            {{
              archiveAction === 'archive' ? 'Confirmar archivado' : 'Confirmar eliminación lógica'
            }}
          </button>
        </div>
      </form>
    </dialog>
    <dialog
      ref="permanentDeleteDialog"
      class="el-dialog el-permanent-delete-dialog"
      aria-labelledby="el-permanent-delete-title"
      @cancel="busy && $event.preventDefault()"
    >
      <p class="el-eyebrow el-eyebrow-dark">ACCIÓN IRREVERSIBLE</p>
      <h2 id="el-permanent-delete-title">¿Eliminar definitivamente este vuelo?</h2>
      <form v-if="permanentDeleteTarget" @submit.prevent="permanentlyDelete">
        <p>Este Empty Leg se eliminará permanentemente y no podrás recuperarlo ni restaurarlo.</p>
        <dl class="el-delete-summary">
          <div>
            <dt>Ruta</dt>
            <dd>
              {{
                permanentDeleteTarget.origin_airport.icao ||
                airportLabel(permanentDeleteTarget.origin_airport)
              }}
              →
              {{
                permanentDeleteTarget.destination_airport.icao ||
                airportLabel(permanentDeleteTarget.destination_airport)
              }}
            </dd>
          </div>
          <div>
            <dt>Aeronave</dt>
            <dd>
              {{ permanentDeleteTarget.aircraft.model
              }}<template v-if="permanentDeleteTarget.aircraft.registration">
                · {{ permanentDeleteTarget.aircraft.registration }}</template
              >
            </dd>
          </div>
          <div>
            <dt>Identificador</dt>
            <dd>#{{ permanentDeleteTarget.id }}</dd>
          </div>
          <div>
            <dt>Salida</dt>
            <dd>
              {{
                dateLabel(
                  permanentDeleteTarget.departure_at,
                  permanentDeleteTarget.origin_airport.timezone,
                  'shortOffset',
                )
              }}
            </dd>
          </div>
        </dl>
        <label class="el-confirmation-input"
          >Escribe ELIMINAR para confirmar
          <input
            v-model="permanentDeleteConfirmation"
            name="confirmation"
            autocomplete="off"
            :disabled="busy"
            spellcheck="false"
          />
        </label>
        <p v-if="permanentDeleteError" class="el-error" role="alert">{{ permanentDeleteError }}</p>
        <div class="el-actions">
          <button type="button" :disabled="busy" @click="permanentDeleteDialog.close()">
            Volver
          </button>
          <button
            class="el-danger"
            type="submit"
            :disabled="busy || permanentDeleteConfirmation !== 'ELIMINAR'"
          >
            {{ busy ? 'Eliminando…' : 'Eliminar definitivamente' }}
          </button>
        </div>
      </form>
    </dialog>
  </section>
</template>
