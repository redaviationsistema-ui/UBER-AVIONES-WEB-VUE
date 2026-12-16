<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import PublicationInventory from '../../empty-legs/bookings/PublicationInventory.vue'
import EmptyLegActions from './EmptyLegActions.vue'
import EmptyLegForm from './EmptyLegForm.vue'
import { emptyLegApi, errorMessage } from './emptyLegApi'
import { airportLabel, dateLabel, money, statusLabels } from './emptyLegFields'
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
const listStatuses = ['all', 'draft', 'published', 'paused', 'cancelled', 'expired', 'completed', 'archived']
const statusFilter = computed(() => listStatuses.includes(route.query.status) ? route.query.status : 'all')
const isList = computed(() => !id.value && !mode.value)
const isNew = computed(() => id.value === 'nuevo' && !mode.value)
const editing = computed(() => mode.value === 'editar')
const loading = ref(true)
const busy = ref(false)
const loadError = ref('')
const saveError = ref('')
const fieldErrors = ref({})
const notice = ref(null)
const listing = ref(null)
const leg = ref(null)
const fleet = ref([])
const zones = ref(new Map())
const zonesUnavailable = ref(false)
const retry = ref(0)
const cancelDialog = ref(null)
const cancelLeg = ref(null)
const reason = ref('')
const cancelError = ref('')
const archiveDialog = ref(null)
const archiveTarget = ref(null)
const archiveAction = ref('archive')
const archiveError = ref('')
const uncertainCreation = ref(false)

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
        isNew.value ||
        (editing.value && record.publication.allowed_actions?.includes('edit'))
      if (editable) {
        const [ownedFleet, airportZones] = await Promise.all([
          emptyLegApi.fleet(),
          emptyLegApi.airportZones().catch(() => null),
        ])
        if (current) {
          fleet.value = ownedFleet
          zones.value = airportZones || new Map()
          zonesUnavailable.value = airportZones === null
        }
      }
    } catch (error) {
      if (current) loadError.value = errorMessage(error)
    } finally {
      if (current) loading.value = false
    }
  },
  { immediate: true },
)

const showForm = computed(
  () =>
    isNew.value ||
    (editing.value && leg.value?.publication.allowed_actions?.includes('edit')),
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
const operationsRoute = (id) => ({ path: '/operador/empty-legs/operacion', query: id ? { empty_leg_id: id } : {} })
const operationRouteActive = computed(() => route.path.endsWith('/operacion'))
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

function clearFeedback() {
  notice.value = null
  saveError.value = ''
  fieldErrors.value = {}
}

async function save(fields, publish) {
  if (busy.value || uncertainCreation.value) return
  busy.value = true
  clearFeedback()
  const existingId = leg.value?.id
  const path = route.fullPath
  try {
    let saved = await emptyLegApi.save(fields, existingId)
    if (route.fullPath !== path) return
    if (publish) {
      try {
        saved = await emptyLegApi.transition(saved.id, 'publish')
        if (route.fullPath === path) notice.value = { id: saved.id, text: 'Empty Leg publicado.' }
      } catch (error) {
        if (route.fullPath === path)
          notice.value = {
            id: saved.id,
            error: true,
            text: `El registro se guardó. No se pudo confirmar la publicación. ${errorMessage(error)}`,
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
    uncertainCreation.value = uncertain
    saveError.value = uncertain
      ? `${errorMessage(error)} Consulta el listado para verificar si se creó el borrador antes de intentar otro registro.`
      : errorMessage(error)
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
      notice.value = { id: item.id, text: `Borrador #${item.id} eliminado del portal. El historial se conservó.` }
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
  const query = (targetPage === 1 ? {} : { page: targetPage })
  if (statusFilter.value !== 'all') query.status = statusFilter.value
  return { ...listRoute, query }
}

function changeStatus(event) {
  const status = event.target.value
  router.push({ ...listRoute, query: status === 'all' ? {} : { status } })
}
</script>

<template>
  <section class="el-portal" :aria-busy="loading || busy">
    <header class="el-header">
      <div>
        <p class="el-eyebrow">SKY GROUP <span>·</span> OPERACIÓN AÉREA</p>
        <nav class="el-breadcrumbs" aria-label="Ruta de navegación">
          <RouterLink :to="pagination(page)">Empty Legs</RouterLink>
          <span v-if="!isList" aria-hidden="true">/</span>
          <span v-if="!isList">{{ isNew ? 'Nueva publicación' : `Vuelo #${id}` }}</span>
        </nav>
        <h1>{{ heading }}</h1>
        <p class="el-subtitle">Administra disponibilidad, publicación y seguimiento de tu flota.</p>
      </div>
      <RouterLink v-if="isList && listing" class="el-primary" :to="newRoute"
        >Nuevo Empty Leg</RouterLink
      >
    </header>
    <nav v-if="!isNew && !showForm" class="el-tabs" aria-label="Secciones Empty Legs">
      <RouterLink :aria-current="isList ? 'page' : undefined" :to="pagination(page)">Publicaciones</RouterLink>
      <RouterLink v-if="leg" :to="bookingRoute(leg.id)">Reservaciones</RouterLink>
      <RouterLink v-if="leg" :to="financeRouteFor(leg.id)">Finanzas</RouterLink>
      <RouterLink :to="operationsRoute(isList ? '' : id)" :aria-current="operationRouteActive ? 'page' : undefined">Operaciones</RouterLink>
    </nav>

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
          <div><p class="el-eyebrow el-eyebrow-dark">PORTAFOLIO</p><h2>Publicaciones de tu flota</h2></div>
          <span class="el-page-note">{{ listing.data.length }} en esta página · página {{ listing.current_page }} de {{ listing.last_page }}</span>
        </div>
        <label class="el-filter">Filtrar publicaciones
          <select :value="statusFilter" aria-label="Filtrar Empty Legs por estado" @change="changeStatus">
            <option value="all">Todos</option>
            <option value="draft">Borradores</option>
            <option value="published">Publicados</option>
            <option value="paused">Pausados</option>
            <option value="cancelled">Cancelados</option>
            <option value="expired">Vencidos</option>
            <option value="completed">Completados</option>
            <option value="archived">Archivados</option>
          </select>
        </label>
        <p v-if="!listing.data.length" role="status">
          {{
            page === 1
              ? 'Aún no tienes Empty Legs registrados.'
              : 'Esta página no tiene publicaciones.'
          }}
        </p>
        <template v-else>
          <div class="el-counts" aria-label="Estados de esta página">
            <strong>En esta página</strong>
            <span v-for="[status, count] in pageCounts" :key="status"
              >{{ statusLabels[status] || status }} {{ count }}</span
            >
          </div>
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
                  </td>
                  <td>
                    {{ dateLabel(item.departure_at, item.origin_airport.timezone)
                    }}<small>{{
                      dateLabel(item.arrival_at, item.destination_airport.timezone)
                    }}</small>
                  </td>
                  <td>
                    {{ money(item.publication.price_per_seat_minor, item.publication.currency) }} /
                    asiento
                    <small
                      >{{ item.publication.offered_seats }} ofrecidos ·
                      {{ item.publication.deposit_percent }}% anticipo</small
                    >
                    <small v-if="Number.isInteger(item.publication.available_seats)">
                      {{
                        item.publication.available_seats === 0
                          ? 'Agotado'
                          : item.publication.available_seats + ' disponibles'
                      }}
                    </small>
                  </td>
                  <td>
                    <strong>{{
                      statusLabels[item.publication.display_status || item.publication.status] || item.publication.status
                    }}</strong>
                    <small
                      >Cierre
                      {{
                        dateLabel(
                          item.publication.booking_deadline_at,
                          item.origin_airport.timezone,
                        )
                      }}</small
                    >
                  </td>
                  <td>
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
        <div class="el-section-heading"><div><p class="el-eyebrow el-eyebrow-dark">{{ isNew ? 'NUEVA OFERTA' : 'ACTUALIZAR OFERTA' }}</p><h2>Información del vuelo y la publicación</h2></div></div>
        <p v-if="zonesUnavailable" class="el-muted">
          No se pudo cargar el catálogo de zonas horarias. Indica las zonas manualmente si están
          vacías.
        </p>
        <EmptyLegForm
          :key="leg?.id || 'new'"
          :leg="leg"
          :fleet="fleet"
          :zones="zones"
          :busy="busy || uncertainCreation"
          :errors="fieldErrors"
          @save="save"
        />
      </section>

      <section v-else-if="leg" class="el-panel">
        <p class="el-eyebrow el-eyebrow-dark">DETALLE DE PUBLICACIÓN <span>·</span> #{{ leg.id }}</p>
        <p v-if="editing" role="alert" class="el-error">
          Solo se pueden editar borradores o publicaciones pausadas.
        </p>
        <div class="el-detail-header">
          <div>
            <strong
              >{{ leg.origin_airport.icao || airportLabel(leg.origin_airport) }} →
              {{ leg.destination_airport.icao || airportLabel(leg.destination_airport) }}</strong
            >
            <p>
              {{ leg.aircraft.model }}
              <template v-if="leg.aircraft.registration"> · {{ leg.aircraft.registration }}</template>
              · #{{ leg.id }}
            </p>
          </div>
            <span class="el-badge">{{
            statusLabels[leg.publication.display_status || leg.publication.status] || leg.publication.status
          }}</span>
        </div>
        <div class="el-route-visual" aria-label="Ruta del vuelo">
          <div><span>ORIGEN</span><strong>{{ leg.origin_airport.icao || airportLabel(leg.origin_airport) }}</strong><small>{{ leg.origin_airport.city || leg.origin_airport.name || '—' }}</small></div>
          <div class="el-route-line" aria-hidden="true"><span></span></div>
          <div><span>DESTINO</span><strong>{{ leg.destination_airport.icao || airportLabel(leg.destination_airport) }}</strong><small>{{ leg.destination_airport.city || leg.destination_airport.name || '—' }}</small></div>
        </div>
        <dl class="el-grid el-summary">
          <div>
            <dt>Salida</dt>
            <dd>{{ dateLabel(leg.departure_at, leg.origin_airport.timezone) }}</dd>
          </div>
          <div>
            <dt>Llegada</dt>
            <dd>{{ dateLabel(leg.arrival_at, leg.destination_airport.timezone) }}</dd>
          </div>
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
              {{ dateLabel(leg.publication.booking_deadline_at, leg.origin_airport.timezone) }}
            </dd>
          </div>
          <div v-if="leg.publication.published_at">
            <dt>Fecha de publicación</dt>
            <dd>{{ dateLabel(leg.publication.published_at, leg.origin_airport.timezone) }}</dd>
          </div>
          <div v-if="leg.publication.cancelled_at">
            <dt>Fecha de cancelación</dt>
            <dd>{{ dateLabel(leg.publication.cancelled_at, leg.origin_airport.timezone) }}</dd>
          </div>
          <div v-if="leg.publication.cancellation_reason">
            <dt>Motivo de cancelación</dt>
            <dd>{{ leg.publication.cancellation_reason }}</dd>
          </div>
        </dl>
        <PublicationInventory :publication="leg.publication" />
        <p class="el-operation-hint">La finalización del servicio y el historial operativo se administran desde la sección Operaciones.</p>
        <div class="el-actions el-summary">
          <RouterLink :to="bookingRoute(leg.id)">Reservaciones</RouterLink>
          <RouterLink :to="financeRouteFor(leg.id)">Finanzas</RouterLink>
          <RouterLink :to="operationsRoute(leg.id)">Abrir Operaciones</RouterLink>
          <button type="button" :disabled="busy" @click="retry++">Actualizar publicación</button>
        </div>
        <EmptyLegActions :leg="leg" :busy="busy" @action="requestAction" />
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
    <dialog ref="archiveDialog" class="el-dialog" aria-labelledby="el-archive-title" @cancel="busy && $event.preventDefault()">
      <form @submit.prevent="archiveOperation(archiveAction)">
        <h2 id="el-archive-title">{{ archiveAction === 'archive' ? '¿Deseas archivar este Empty Leg?' : '¿Eliminar este borrador?' }}</h2>
        <p v-if="archiveAction === 'archive'">La publicación dejará de aparecer en el listado principal. Su historial de reservaciones y movimientos financieros permanecerá disponible.</p>
        <p v-else>Se ocultará este borrador. El registro permanecerá conservado en el historial administrativo.</p>
        <p v-if="archiveError" class="el-error" role="alert">{{ archiveError }}</p>
        <div class="el-actions">
          <button type="button" :disabled="busy" @click="archiveDialog.close()">Volver</button>
          <button :class="archiveAction === 'archive' ? 'el-primary' : 'el-danger'" type="submit" :disabled="busy">{{ archiveAction === 'archive' ? 'Confirmar archivado' : 'Confirmar eliminación lógica' }}</button>
        </div>
      </form>
    </dialog>
  </section>
</template>
