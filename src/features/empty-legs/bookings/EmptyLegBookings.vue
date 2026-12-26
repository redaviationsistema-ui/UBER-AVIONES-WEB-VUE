<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../../stores/auth'
import { adminEmptyLegApi } from '../../admin/empty-legs/adminEmptyLegApi'
import { emptyLegApi } from '../../operator/empty-legs/emptyLegApi'
import BookingDetail from './BookingDetail.vue'
import BookingFinancialPageSummary from './BookingFinancialPageSummary.vue'
import BookingFilters from './BookingFilters.vue'
import BookingList from './BookingList.vue'
import { bookingError, bookingFilters, instant, validId, validateFilters } from './bookingDisplay'
import '../../admin/empty-legs/adminEmptyLegs.css'

const props = defineProps({ admin: Boolean })
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const legId = computed(() => String(route.params.id || ''))
const bookingId = computed(() => String(route.params.bookingId || ''))
const filters = computed(() => (props.admin ? bookingFilters(route.query) : {}))
const page = computed(() => (validId(route.query.page) ? Number(route.query.page) : 1))
const publicationPage = computed(() =>
  validId(route.query.publication_page) ? Number(route.query.publication_page) : 1,
)
const financeRoute = computed(() =>
  ['operator-empty-leg-finances', 'admin-empty-leg-finances'].includes(route.name),
)
const error = ref('')
const invalid = ref(false)
const loading = ref(true)
const result = ref(null)
const now = ref(NaN)
const revision = ref(0)

function target(targetPage, detailId = '', applied = filters.value) {
  return {
    name: props.admin ? 'admin-empty-leg-bookings' : 'operator-empty-leg-bookings',
    params: { ...(props.admin ? {} : { id: legId.value }), bookingId: detailId },
    query: {
      ...applied,
      ...(targetPage > 1 ? { page: targetPage } : {}),
      ...(!props.admin && publicationPage.value > 1
        ? { publication_page: publicationPage.value }
        : {}),
    },
  }
}

function applyFilters(applied) {
  const next = target(1, '', applied)
  if (router.resolve(next).fullPath === route.fullPath) revision.value++
  else router.push(next)
}

const publicationQuery = computed(() =>
  publicationPage.value > 1 ? { page: publicationPage.value } : {},
)
const outlet = computed(() => {
  const allowed = props.admin
    ? ['admin-empty-leg-bookings', 'admin-empty-leg-finances']
    : ['operator-empty-leg-bookings', 'operator-empty-leg-finances']
  return allowed.includes(route.name) ? route.name : ''
})

watch(
  [() => route.fullPath, () => auth.token, () => auth.isAuthenticated, revision],
  async (_, __, onCleanup) => {
    const controller = new AbortController()
    let timer
    onCleanup(() => {
      controller.abort()
      clearTimeout(timer)
    })
    result.value = null
    error.value = ''
    loading.value = false
    invalid.value = false
    if (route.name !== outlet.value) return
    if (!auth.isAuthenticated) {
      error.value = bookingError({ status: 401 }, props.admin)
      return
    }

    const id = bookingId.value
    const leg = legId.value
    const admin = props.admin
    const query = filters.value
    if ((!admin && !validId(leg)) || (id && !validId(id))) {
      invalid.value = true
      error.value = 'El identificador del vuelo o de la reservación no es válido.'
      return
    }
    if (admin && !id) {
      const message = validateFilters(query)
      if (message) {
        invalid.value = true
        error.value = message
        return
      }
    }

    loading.value = true
    try {
      const { signal } = controller
      const access = admin ? adminEmptyLegApi : emptyLegApi
      const response = id
        ? await access.booking(id, signal)
        : admin
          ? await access.bookings({ ...query, page: page.value }, signal)
          : await access.bookings(leg, page.value, signal)
      if (signal.aborted) return

      const data = id ? response.booking : response.bookings
      if (id && (String(data?.id) !== id || (!admin && String(data?.empty_leg?.id) !== leg))) {
        throw Object.assign(new Error('Booking outside route'), { status: 404 })
      }
      if (
        !id &&
        (!Array.isArray(data?.data) ||
          !['current_page', 'last_page', 'total'].every((key) => Number.isInteger(data[key])))
      ) {
        throw Object.assign(new Error('Invalid paginator'), { status: 502 })
      }

      now.value = instant(response.server_time)
      let contractState = response.contract_state || null
      let contractStateError = ''
      let cancellation = null
      if (id && !admin) {
        try {
          const contractResponse = await emptyLegApi.bookingContract(id, signal)
          if (!signal.aborted) contractState = contractResponse.contract_state || null
        } catch (failure) {
          if (!signal.aborted) {
            contractStateError =
              Number(failure?.status) === 401
                ? 'Tu sesión terminó. Inicia sesión nuevamente.'
                : 'No se pudo consultar el estado contractual de esta reservación.'
          }
        }
        try {
          const cancellationResponse = await emptyLegApi.bookingCancellation(id, signal)
          if (!signal.aborted) cancellation = cancellationResponse.cancellation || null
        } catch (failure) {
          if (!signal.aborted && Number(failure?.status) !== 404) contractStateError ||= 'No se pudo consultar el estado de cancelación de esta reservación.'
        }
      }
      if (signal.aborted) return
      result.value = id ? { ...data, contract_state: contractState, contract_state_error: contractStateError, cancellation } : data
      const rows = id ? [data] : data.data
      const nextExpiry = Math.min(
        ...rows
          .filter((row) => row.status === 'held')
          .map((row) => instant(row.expires_at))
          .filter((time) => time > now.value),
      )
      const delay = nextExpiry - now.value
      if (delay > 0 && delay < 2_147_483_000) {
        timer = setTimeout(() => {
          now.value = nextExpiry
          revision.value++
        }, delay + 100)
      }
    } catch (failure) {
      if (!controller.signal.aborted) error.value = bookingError(failure, admin, Boolean(id))
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <section
    class="ael booking-supervision"
    :class="{ 'booking-operator': !admin }"
    :aria-busy="loading"
  >
    <header class="ael-header">
      <nav class="booking-links" aria-label="Empty Legs">
        <RouterLink v-if="admin" :to="{ name: 'admin-empty-legs' }">Publicaciones</RouterLink>
        <template v-else>
          <RouterLink :to="{ name: 'operator-empty-legs', query: publicationQuery }"
            >Mis Empty Legs</RouterLink
          >
          <RouterLink
            v-if="validId(legId)"
            :to="{ name: 'operator-empty-legs', params: { id: legId }, query: publicationQuery }"
            >Vuelo #{{ legId }}</RouterLink
          >
        </template>
        <RouterLink
          v-if="admin"
          :to="{
            name: 'admin-empty-leg-finances',
            query: { ...filters, ...(page > 1 ? { page } : {}) },
          }"
          >Finanzas</RouterLink
        >
        <RouterLink v-if="admin" to="/admin/empty-legs/contratos">Contratos</RouterLink>
        <RouterLink
          v-else-if="validId(legId)"
          :to="{
            name: 'operator-empty-leg-finances',
            params: { id: legId },
            query:
              page > 1
                ? { page, ...(publicationPage > 1 ? { publication_page: publicationPage } : {}) }
                : {},
          }"
          >Finanzas del vuelo</RouterLink
        >
        <RouterLink v-if="bookingId && (admin || validId(legId))" :to="target(page)"
          >Reservaciones</RouterLink
        >
      </nav>
      <div class="ael-route">
        <h1>
          {{
            bookingId && validId(bookingId)
              ? 'Reservación #' + bookingId
              : financeRoute
                ? admin
                  ? 'Finanzas Empty Legs · Administración'
                  : 'Finanzas del vuelo #' + legId
                : 'Reservaciones Empty Legs'
          }}
        </h1>
        <button type="button" class="ael-button" :disabled="loading || invalid" @click="revision++">
          Actualizar
        </button>
      </div>
    </header>
    <BookingFilters v-if="admin && !bookingId" :applied="filters" @apply="applyFilters" />
    <p v-if="loading" class="ael-panel" role="status">Cargando reservaciones…</p>
    <div v-else-if="error" class="ael-panel">
      <p class="ael-error" role="alert">{{ error }}</p>
      <button v-if="!invalid" type="button" class="ael-button" @click="revision++">
        Reintentar consulta
      </button>
    </div>
    <BookingDetail v-else-if="result && bookingId" :booking="result" :now="now" :admin="admin" />
    <template v-else-if="result">
      <BookingFinancialPageSummary v-if="financeRoute && result.data" :page="result" />
      <BookingList :page="result" :now="now" :admin="admin" :route-for="target" />
    </template>
  </section>
</template>

<style>
.booking-links,
.booking-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  padding: 0;
  list-style: none;
}
.booking-links {
  margin-bottom: 0.6rem;
}
.booking-operator .ael-header :is(a, h1) {
  color: #f8f3e8;
}
.booking-supervision .ael-header button:disabled {
  opacity: 0.64;
  cursor: default;
}
.booking-supervision .ael-filters input {
  min-width: 0;
  border: 1px solid var(--ael-border);
  border-radius: 0.4rem;
  padding: 0.4rem 0.55rem;
  font: inherit;
  background: white;
  color: var(--ael-ink);
}
.booking-supervision .ael-tag[data-state='held'] {
  background: #def1e9;
  color: #195442;
}
.booking-supervision .ael-tag[data-state='expired'] {
  background: #fbefd8;
  color: #694809;
}
</style>
