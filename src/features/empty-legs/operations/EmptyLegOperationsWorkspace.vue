<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../../stores/auth'
import { emptyLegOperationsApi, operationsError } from '../../operator/empty-legs/emptyLegOperationsApi'
import { adminEmptyLegOperationsApi, adminOperationsError } from '../../admin/empty-legs/adminEmptyLegOperationsApi'
import { providerLabel } from '../../admin/empty-legs/adminEmptyLegDisplay'
import '../../admin/empty-legs/adminEmptyLegs.css'
import EmptyLegCompletionAction from './EmptyLegCompletionAction.vue'
import { emptyLegApi } from '../../operator/empty-legs/emptyLegApi'
import { adminEmptyLegApi } from '../../admin/empty-legs/adminEmptyLegApi'
import { emptyLegNotificationGroups, emptyLegNotificationLabel } from './emptyLegNotificationCatalog'

const props = defineProps({ admin: Boolean })
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const api = computed(() => props.admin ? adminEmptyLegOperationsApi : emptyLegOperationsApi)
const errorFor = computed(() => props.admin ? adminOperationsError : operationsError)
const tab = ref('notifications')
const notifications = ref(null)
const unread = ref(null)
const notificationPage = ref(1)
const notificationType = ref('')
const proposals = ref(null)
const proposalPage = ref(1)
const proposalStatus = ref('')
const completions = ref(null)
const completionPage = ref(1)
const bookingLookup = ref('')
const providerProposals = ref(null)
const providerBooking = ref(null)
const loading = ref(false)
const busyId = ref('')
const error = ref('')
const notice = ref('')
const revision = ref(0)
const operationalLeg = ref(null)
const operationalLegError = ref('')
const operationalLegLoading = ref(false)
let epoch = 0

const countText = computed(() => unread.value == null ? 'No disponible' : String(unread.value))
const listRoute = computed(() => props.admin ? '/admin/empty-legs' : '/renta/operador/empty-legs')

function dataOf(notification) {
  const data = notification?.data && typeof notification.data === 'object' ? notification.data : notification?.payload
  return data && typeof data === 'object' ? data : {}
}
function notificationLabel(item) { return emptyLegNotificationLabel(item?.type) }
function statusLabel(value) {
  return ({ proposed: 'Propuesto', accepted: 'Aceptado', rejected: 'Rechazado', held: 'Apartado vigente', expired: 'Vencido', confirmed: 'Confirmado', cancelled: 'Cancelado', completed: 'Completado', published: 'Publicado', paused: 'Pausado', draft: 'Borrador', pending: 'Pendiente', failed: 'No completado' })[value] || 'Estado actualizado'
}
function validPositiveId(value) {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? String(id) : ''
}
function formatDate(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return '—'
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
function setPage(which, next) {
  if (which === 'notifications') notificationPage.value = Math.max(1, next)
  if (which === 'proposals') proposalPage.value = Math.max(1, next)
  if (which === 'completions') completionPage.value = Math.max(1, next)
  revision.value++
}
async function refreshUnread(signal) {
  try {
    const response = await api.value.unreadCount(signal)
    if (!signal?.aborted) unread.value = Number.isSafeInteger(response.unread_count) && response.unread_count >= 0 ? response.unread_count : null
  } catch { /* A failed count is unknown, never zero. */ }
}
async function refresh(signal) {
  const requestEpoch = ++epoch
  loading.value = true
  error.value = ''
  notice.value = ''
  try {
    if (tab.value === 'notifications') {
      const query = { page: notificationPage.value }
      if (notificationType.value) query['types[]'] = notificationType.value
      const result = await api.value.notifications(query, signal)
      if (requestEpoch === epoch && !signal?.aborted) notifications.value = result.notifications
      await refreshUnread(signal)
    } else if (props.admin && tab.value === 'proposals') {
      const query = { page: proposalPage.value }
      if (proposalStatus.value) query.status = proposalStatus.value
      const result = await api.value.proposals(query, signal)
      if (requestEpoch === epoch && !signal?.aborted) proposals.value = result.proposals
    } else if (tab.value === 'completions') {
      const result = await api.value.completions(completionPage.value, signal)
      if (requestEpoch === epoch && !signal?.aborted) completions.value = result.completions
    }
  } catch (failure) {
    if (requestEpoch === epoch && !signal?.aborted) error.value = errorFor.value(failure)
  } finally {
    if (requestEpoch === epoch && !signal?.aborted) loading.value = false
  }
}
watch([tab, notificationPage, notificationType, proposalPage, proposalStatus, completionPage, () => auth.token, () => auth.isAuthenticated, revision, () => props.admin], (_, __, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  refresh(controller.signal)
}, { immediate: true })

watch([() => route.query.empty_leg_id, () => props.admin, () => auth.token], async ([rawId], _, onCleanup) => {
  const id = validPositiveId(rawId)
  if (id) tab.value = 'completions'
  operationalLeg.value = null
  operationalLegError.value = ''
  if (!id) return
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  operationalLegLoading.value = true
  try {
    const response = props.admin
      ? await adminEmptyLegApi.detail(id, controller.signal)
      : await emptyLegApi.detail(id)
    if (!controller.signal.aborted && String(response?.id) === id) operationalLeg.value = response
    else if (!controller.signal.aborted) operationalLegError.value = 'No se pudo consultar el vuelo solicitado. Actualiza la página e inténtalo de nuevo.'
  } catch (failure) {
    if (!controller.signal.aborted) operationalLegError.value = errorFor.value(failure)
  } finally {
    if (!controller.signal.aborted) operationalLegLoading.value = false
  }
}, { immediate: true })

async function openNotification(item) {
  const logical = dataOf(item)
  if (!String(item.type || '').startsWith('empty_legs.') || logical.domain !== 'empty_legs') {
    error.value = 'Esta notificación no corresponde a una operación Empty Legs.'
    return
  }
  busyId.value = String(item.id)
  error.value = ''
  try {
    let target
    if (['provider.empty_leg_booking', 'admin.empty_leg_financial', 'admin.empty_legs'].includes(logical.destination) && logical.booking_id) {
      const bookingId = validPositiveId(logical.booking_id)
      if (!bookingId) throw new Error('La notificación no contiene una reservación válida.')
      const response = props.admin
        ? await adminEmptyLegOperationsApi.booking(bookingId)
        : await emptyLegOperationsApi.booking(bookingId)
      if (String(response.booking?.id) !== bookingId) throw new Error('No se pudo verificar la reservación solicitada.')
      const legId = validPositiveId(response.booking?.empty_leg?.id)
      if (!props.admin && !legId) throw new Error('La reservación no contiene el Empty Leg correspondiente.')
      target = props.admin
        ? { name: 'admin-empty-leg-bookings', params: { bookingId } }
        : { name: 'operator-empty-leg-bookings', params: { id: legId, bookingId } }
    } else if (['provider.empty_leg_publication', 'admin.empty_legs'].includes(logical.destination)) {
      const legId = validPositiveId(logical.empty_leg_id || logical.leg_id)
      if (!legId) throw new Error('La notificación no contiene una publicación válida.')
      target = props.admin ? { name: 'admin-empty-legs', params: { id: legId } } : { name: 'operator-empty-legs', params: { id: legId } }
    } else {
      throw new Error('No hay una sección disponible para abrir este aviso.')
    }
    try { await api.value.markRead(item.id); item.read_at = item.read_at || new Date().toISOString(); await refreshUnread() } catch { notice.value = 'No pudimos actualizar el estado de lectura. Se abrió el recurso de todos modos.' }
    await router.push(target)
  } catch (failure) {
    error.value = errorFor.value(failure)
    if (!failure?.status && failure?.message) error.value = failure.message
  } finally { busyId.value = '' }
}

async function loadProviderProposals() {
  const id = validPositiveId(bookingLookup.value)
  providerProposals.value = null
  providerBooking.value = null
  error.value = ''
  if (!id) { error.value = 'Escribe un identificador de reservación válido.'; return }
  loading.value = true
  try {
    const [bookingResponse, result] = await Promise.all([emptyLegOperationsApi.booking(id), emptyLegOperationsApi.proposals(id)])
    if (String(bookingResponse.booking?.id) !== id) throw new Error('No se pudo verificar la reservación solicitada.')
    providerBooking.value = bookingResponse.booking
    providerProposals.value = result.proposals
  } catch (failure) {
    error.value = errorFor.value(failure)
    if (!failure?.status && failure?.message) error.value = failure.message
  } finally { loading.value = false }
}

async function goBooking(bookingId) {
  const id = validPositiveId(bookingId)
  if (!id) { error.value = 'Identificador de reservación inválido.'; return }
  try {
    if (props.admin) await adminEmptyLegOperationsApi.booking(id)
    else {
      const result = await emptyLegOperationsApi.booking(id)
      const legId = validPositiveId(result.booking?.empty_leg?.id)
      if (!legId) throw new Error('No se encontró el vuelo relacionado con esta reservación.')
      await router.push({ name: 'operator-empty-leg-bookings', params: { id: legId, bookingId: id } })
      return
    }
    await router.push({ name: 'admin-empty-leg-bookings', params: { bookingId: id } })
  } catch (failure) { error.value = errorFor.value(failure) }
}

async function goLeg(legId) {
  const id = validPositiveId(legId)
  if (!id) return
  await router.push(props.admin ? { name: 'admin-empty-legs', params: { id } } : { name: 'operator-empty-legs', params: { id } })
}
</script>

<template>
  <section class="ael empty-leg-operations" :aria-busy="loading">
    <header class="ael-header">
      <nav class="elo-nav" aria-label="Secciones de Empty Legs">
        <RouterLink :to="listRoute">{{ admin ? 'Publicaciones' : 'Mis Empty Legs' }}</RouterLink>
        <RouterLink v-if="admin" to="/admin/empty-legs/reservaciones">Reservaciones</RouterLink>
        <RouterLink :to="admin ? '/admin/empty-legs/finanzas' : '/operador/empty-legs/finanzas'">Finanzas</RouterLink>
      </nav>
      <h1>Centro operativo</h1>
      <p v-if="admin">Supervisa notificaciones, cambios de horario y vuelos realizados de toda la operación.</p>
      <div class="elo-tabs" role="tablist" aria-label="Secciones operativas">
        <button :aria-label="unread === null ? 'Notificaciones' : `Notificaciones, sin leer en tu cuenta: ${countText}`" :aria-selected="tab === 'notifications'" @click="tab = 'notifications'">Notificaciones <span v-if="unread !== null">({{ unread }})</span></button>
        <button :aria-selected="tab === 'proposals'" @click="tab = 'proposals'">Cambios de horario</button>
        <button :aria-selected="tab === 'completions'" @click="tab = 'completions'">Vuelos finalizados</button>
      </div>
    </header>

    <section v-if="route.query.empty_leg_id" class="ael-panel elo-completion-panel" aria-label="Finalización del vuelo">
      <h2 v-if="!operationalLeg || admin">Confirmar vuelo realizado</h2>
      <p v-if="operationalLegLoading" role="status">Consultando publicación autorizada…</p>
      <p v-else-if="operationalLegError" class="ael-error" role="alert">{{ operationalLegError }}</p>
      <EmptyLegCompletionAction v-else-if="operationalLeg" :leg="operationalLeg" :admin="admin" />
    </section>

    <section v-if="tab === 'notifications'" class="ael-panel">
      <div class="elo-toolbar">
        <h2 v-if="admin">Centro de notificaciones</h2>
        <label>Notificaciones
          <select v-model="notificationType">
            <option value="">Todas las notificaciones</option>
            <optgroup v-for="group in emptyLegNotificationGroups" :key="group.label" :label="group.label">
              <option v-for="[type, label] in group.events" :key="type" :value="type">{{ label }}</option>
            </optgroup>
          </select>
        </label>
        <button class="ael-button" type="button" :disabled="loading" @click="revision++">Actualizar</button>
        <span v-if="!loading && notifications?.data?.length" class="elo-results" role="status">
          {{ notifications.total }} notificaciones · Sin leer en tu cuenta: {{ countText }} · página {{ notifications.current_page }} de {{ notifications.last_page }}
        </span>
      </div>
      <p v-if="loading" role="status">Cargando notificaciones…</p>
      <p v-else-if="notifications && !notifications.data?.length" role="status">{{ notificationType ? 'No hay notificaciones para este tipo.' : 'Estás al día. No tienes notificaciones nuevas.' }}</p>
      <div v-if="notifications?.data?.length" class="ael-scroll" role="region" aria-label="Notificaciones Empty Legs" tabindex="0">
        <table><thead><tr><th>Estado</th><th>Notificación</th><th>Fecha y hora</th><th>Referencia</th><th>Acción</th></tr></thead>
          <tbody><tr v-for="item in notifications.data" :key="item.id"><td>{{ item.read_at ? 'Leída' : 'Sin leer' }}</td><td><strong>{{ notificationLabel(item) }}</strong><small>{{ item.message || 'Hay una actualización de este vuelo.' }}</small></td><td>{{ formatDate(item.created_at) }}</td><td>Reservación #{{ dataOf(item).booking_id || '—' }} · Vuelo #{{ dataOf(item).empty_leg_id || '—' }}</td><td><button class="ael-button" type="button" :disabled="busyId === String(item.id)" @click="openNotification(item)">{{ busyId === String(item.id) ? 'Abriendo…' : 'Ver detalles' }}</button></td></tr></tbody>
        </table>
      </div>
      <nav v-if="notifications && notifications.last_page > 1" class="ael-pagination" aria-label="Páginas de notificaciones"><button :disabled="notificationPage <= 1 || loading" @click="setPage('notifications', notificationPage - 1)">Anterior</button><span>Página {{ notifications.current_page }} de {{ notifications.last_page }}</span><button :disabled="notificationPage >= notifications.last_page || loading" @click="setPage('notifications', notificationPage + 1)">Siguiente</button></nav>
    </section>

    <section v-else-if="admin && tab === 'proposals'" class="ael-panel">
      <div class="elo-toolbar"><h2>Cambios de horario</h2><label>Estado<select v-model="proposalStatus"><option value="">Todos</option><option value="proposed">Pendiente</option><option value="accepted">Aceptado</option><option value="rejected">Rechazado</option></select></label></div>
      <p v-if="loading" role="status">Cargando cambios de horario…</p><p v-else-if="proposals && !proposals.data?.length" role="status">No hay solicitudes de cambio de horario pendientes.</p>
      <div v-if="proposals?.data?.length" class="ael-scroll" role="region" aria-label="Cambios de horario Empty Legs" tabindex="0"><table><thead><tr><th>Reservación</th><th>Horario original</th><th>Horario propuesto</th><th>Motivo</th><th>Estado</th><th>Decisión</th></tr></thead><tbody><tr v-for="item in proposals.data" :key="item.uuid"><td><button class="elo-link" @click="goBooking(item.booking_id)">#{{ item.booking_id }}</button></td><td>{{ formatDate(item.original_departure_at) }} – {{ formatDate(item.original_arrival_at) }}</td><td>{{ formatDate(item.proposed_departure_at) }} – {{ formatDate(item.proposed_arrival_at) }}</td><td>{{ item.reason }}</td><td>{{ statusLabel(item.status) }}</td><td>{{ formatDate(item.decided_at) }}</td></tr></tbody></table></div>
      <nav v-if="proposals && proposals.last_page > 1" class="ael-pagination"><button :disabled="proposalPage <= 1 || loading" @click="setPage('proposals', proposalPage - 1)">Anterior</button><span>Página {{ proposals.current_page }} de {{ proposals.last_page }}</span><button :disabled="proposalPage >= proposals.last_page || loading" @click="setPage('proposals', proposalPage + 1)">Siguiente</button></nav>
    </section>

    <section v-else-if="!admin && tab === 'proposals'" class="ael-panel">
      <form class="elo-toolbar" @submit.prevent="loadProviderProposals"><label>Identificador de reservación<input v-model="bookingLookup" inputmode="numeric" pattern="[1-9][0-9]*" required></label><button class="ael-button" :disabled="loading">Consultar</button></form>
      <p v-if="providerBooking">{{ statusLabel(providerBooking.status) }} · Reservación #{{ providerBooking.id }}</p>
      <p v-if="providerProposals && !providerProposals.data?.length" role="status">No hay solicitudes de cambio de horario pendientes.</p>
      <div v-if="providerProposals?.data?.length" class="ael-scroll"><table><thead><tr><th>Reservación</th><th>Horario original</th><th>Horario propuesto</th><th>Motivo</th><th>Estado</th><th>Decisión</th></tr></thead><tbody><tr v-for="item in providerProposals.data" :key="item.uuid"><td>#{{ item.booking_id }}</td><td>{{ formatDate(item.original_departure_at) }} – {{ formatDate(item.original_arrival_at) }}</td><td>{{ formatDate(item.proposed_departure_at) }} – {{ formatDate(item.proposed_arrival_at) }}</td><td>{{ item.reason }}</td><td>{{ statusLabel(item.status) }}</td><td>{{ formatDate(item.decided_at) }}</td></tr></tbody></table></div>
    </section>

    <section v-else class="ael-panel">
      <div class="elo-toolbar"><h2 v-if="admin">Vuelos finalizados</h2><button class="ael-button" :disabled="loading" @click="revision++">Actualizar</button></div>
      <p v-if="loading" role="status">Cargando vuelos finalizados…</p><p v-else-if="completions && !completions.data?.length" role="status">No hay vuelos finalizados registrados.</p>
      <div v-if="completions?.data?.length" class="ael-scroll" role="region" aria-label="Vuelos finalizados Empty Legs" tabindex="0"><table><thead><tr><th>Vuelo</th><th>Proveedor</th><th>Registrado por</th><th>Fecha y hora</th><th>Nota</th><th>Detalle</th></tr></thead><tbody><tr v-for="item in completions.data" :key="item.id"><td>#{{ item.empty_leg_id }}</td><td>{{ providerLabel(item.empty_leg?.provider_id) }}</td><td>{{ item.completed_by_name || 'Usuario autorizado' }}</td><td>{{ formatDate(item.completed_at) }}</td><td>{{ item.completion_note }}</td><td><button class="elo-link" @click="goLeg(item.empty_leg_id)">Ver vuelo</button></td></tr></tbody></table></div>
      <nav v-if="completions && completions.last_page > 1" class="ael-pagination"><button :disabled="completionPage <= 1 || loading" @click="setPage('completions', completionPage - 1)">Anterior</button><span>Página {{ completions.current_page }} de {{ completions.last_page }}</span><button :disabled="completionPage >= completions.last_page || loading" @click="setPage('completions', completionPage + 1)">Siguiente</button></nav>
    </section>
    <p v-if="notice" class="ael-notice" role="status">{{ notice }}</p>
    <p v-if="error" class="ael-error" role="alert">{{ error }}</p>
  </section>
</template>

<style scoped>
.empty-leg-operations{max-width:1440px;margin:1rem auto;padding:clamp(.25rem,1.2vw,1rem);color:#142740}.empty-leg-operations .ael-header{padding:clamp(1rem,2.5vw,1.6rem);border-radius:1rem;background:#102b49;color:#fff;box-shadow:0 12px 30px #102b4926}.empty-leg-operations .ael-header h1{color:#fff;font-size:clamp(1.55rem,3vw,2.2rem)}.empty-leg-operations .ael-header>p{color:#e5edf6;line-height:1.5}.elo-nav,.elo-tabs,.elo-toolbar{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}.elo-nav a,.elo-tabs button{border:1px solid #dce4ed;border-radius:.55rem;padding:.55rem .85rem;color:#102b49;background:#fff;text-decoration:none;font-weight:700}.elo-tabs{margin:1rem 0;padding-bottom:.75rem;border-bottom:1px solid #ffffff35}.elo-tabs [aria-selected="true"]{background:#102b49;color:#fff;border-color:#102b49}.elo-toolbar{justify-content:space-between;margin-bottom:.8rem}.elo-toolbar label{display:grid;gap:.35rem}.elo-toolbar input,.elo-toolbar select{padding:.55rem .7rem;border:1px solid #cbd6e2;border-radius:.55rem;font:inherit}.empty-leg-operations small{display:block;white-space:normal;max-width:28rem;color:#62738a;margin-top:.25rem}.elo-link{border:0;background:transparent;color:#163c63;text-decoration:underline;cursor:pointer}.ael-error{color:#8a2430}.ael-notice{color:#195442}.elo-completion-panel{border-left:3px solid #b99352}.empty-leg-operations [role="tablist"]{gap:.4rem}.empty-leg-operations .elo-nav a:hover,.empty-leg-operations .elo-tabs button:hover{box-shadow:0 5px 14px #102b491c}.empty-leg-operations .ael-scroll{max-width:100%}@media(max-width:48rem){.empty-leg-operations{padding:.25rem}.empty-leg-operations .elo-toolbar>*{width:100%}.empty-leg-operations .elo-nav a,.empty-leg-operations .elo-tabs button{flex:1 1 auto;text-align:center}.empty-leg-operations .ael-panel{border-radius:.75rem}}
</style>
