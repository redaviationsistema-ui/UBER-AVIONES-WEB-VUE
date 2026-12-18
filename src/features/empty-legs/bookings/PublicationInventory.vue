<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { instant } from './bookingDisplay'

const props = defineProps({
  publication: { type: Object, default: () => ({}) },
  compact: Boolean,
  now: { type: Number, default: null },
})
const localNow = ref(Date.now())
const currentNow = computed(() => props.now ?? localNow.value)
let deadlineTimer
function scheduleDeadline(deadline) {
  clearTimeout(deadlineTimer)
  const closesAt = instant(deadline)
  if (!Number.isFinite(closesAt)) return
  const wake = () => {
    const remaining = closesAt - Date.now()
    if (remaining <= 0) {
      localNow.value = Date.now()
      return
    }
    deadlineTimer = setTimeout(wake, Math.min(remaining + 5, 2_147_000_000))
  }
  wake()
}
watch(
  () => [props.publication.booking_deadline_at, props.now],
  ([deadline, fixedNow]) => {
    clearTimeout(deadlineTimer)
    if (fixedNow == null) scheduleDeadline(deadline)
  },
  { immediate: true },
)
onBeforeUnmount(() => clearTimeout(deadlineTimer))
const fields = [
  ['offered_seats', 'Ofrecidos'],
  ['held_seats', 'Apartados vigentes'],
  ['confirmed_seats', 'Confirmados'],
  ['available_seats', 'Disponibles'],
]
const missing = computed(() =>
  fields.some(([key]) => !Number.isInteger(props.publication[key])),
)
const archived = computed(() =>
  Boolean(props.publication.archived_at) ||
  [props.publication.status, props.publication.display_status].includes('archived'),
)
const closed = computed(() => props.compact && (
  archived.value ||
  [props.publication.status, props.publication.display_status].includes('cancelled')
))
const availability = computed(() => {
  const {
    status,
    can_book: canBook,
    available_seats: available,
    booking_deadline_at: deadline,
  } = props.publication
  const serverState = props.publication.availability_status
  if (serverState === 'cancelled') return 'Cancelado'
  if (serverState === 'off_sale') return 'Fuera de venta'
  if (serverState === 'closed') return 'Reservaciones cerradas'
  if (archived.value) return 'Fuera de venta · Publicación archivada'
  if ([status, props.publication.display_status].includes('cancelled')) return 'Cancelado'
  if (status === 'paused' || status === 'draft') return 'Fuera de venta'
  const deadlineAt = instant(deadline)
  if (!Number.isFinite(deadlineAt)) return 'Disponibilidad no confirmada'
  if (Number.isFinite(deadlineAt) && deadlineAt <= currentNow.value) return 'Reservaciones cerradas'
  if (missing.value) return 'Disponibilidad no confirmada'
  const serverStates = {
    available: `${available} lugares disponibles`,
    sold_out: 'Agotado',
    bookings_disabled: 'Apartados no habilitados',
    booking_unavailable: 'Reservaciones no disponibles',
    closed: 'Reservaciones cerradas',
    cancelled: 'Cancelado',
    off_sale: 'Fuera de venta',
    unknown: 'Disponibilidad no confirmada',
  }
  if (Object.hasOwn(serverStates, serverState)) {
    return serverStates[serverState]
  }
  if (!Number.isInteger(available)) return 'Disponibilidad no confirmada'
  if (canBook === false) {
    return available > 0 ? 'Apartados no habilitados' : 'Disponibilidad no confirmada'
  }
  if (canBook === true && available === 0) return 'Agotado'
  return canBook === true ? `${available} lugares disponibles` : 'Disponibilidad no confirmada'
})
</script>

<template>
  <div class="booking-inventory" :class="{ 'booking-inventory-compact': compact }">
    <h2>Inventario de lugares</h2>
    <dl>
      <div
        v-for="[key, label] in fields"
        :key="key"
        :data-seats="closed && key === 'available_seats' ? 'closed' : key"
      >
        <dt>{{ closed && key === 'available_seats' ? 'Fuera de venta' : label }}</dt>
        <dd>{{ Number.isInteger(publication[key]) ? publication[key] : '—' }}</dd>
      </div>
    </dl>
    <p v-if="availability" :data-state="publication.availability_status || 'unknown'">
      {{ availability }}
    </p>
    <p v-if="missing">No pudimos consultar la disponibilidad completa de este vuelo.</p>
  </div>
</template>

<style scoped>
.booking-inventory dl {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.5rem;
  row-gap: 0.5rem;
  margin: 0.5rem 0;
}
.booking-inventory dt {
  font-size: 0.85em;
}
.booking-inventory dd {
  margin: 0;
  font-weight: 700;
}
.booking-inventory p {
  margin: 0.5rem 0 0;
}

.booking-inventory-compact dl {
  gap: .35rem;
  margin: 0;
}
.booking-inventory-compact dl > div {
  display: flex;
  align-items: center;
  gap: .4rem;
  border: 1px solid transparent;
  border-radius: .45rem;
  background: #f3f6fa;
  padding: .26rem .5rem;
}
.booking-inventory-compact [data-seats="available_seats"] { background: #e5f4eb; color: #175134; }
.booking-inventory-compact [data-seats="held_seats"] { background: #f8efdc; color: #654b1e; }
.booking-inventory-compact [data-seats="confirmed_seats"] { background: #e5eef9; color: #163c67; }
.booking-inventory-compact [data-seats="closed"] { background: #eceef1; color: #414d5d; }
.booking-inventory-compact p { font-size: .85rem; margin: .35rem 0 0; }
.booking-inventory p { color: #4b5563; }
.booking-inventory p[data-state="available"] { color: #175134; }
.booking-inventory p[data-state="sold_out"],
.booking-inventory p[data-state="cancelled"] { color: #8a3434; }
.booking-inventory p[data-state="bookings_disabled"],
.booking-inventory p[data-state="booking_unavailable"],
.booking-inventory p[data-state="closed"],
.booking-inventory p[data-state="off_sale"],
.booking-inventory p[data-state="unknown"] { color: #5b6470; }
</style>
